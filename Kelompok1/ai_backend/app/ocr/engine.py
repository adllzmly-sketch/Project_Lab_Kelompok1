
import io
import cv2
import numpy as np
import pytesseract
import re

from PIL import Image, ImageOps

from app.config import TESSERACT_CMD, OCR_LANG
from app.detection.rules import extract_fields


pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD


def order_points(points):
    rect = np.zeros((4, 2), dtype=np.float32)

    sums = points.sum(axis=1)
    differences = np.diff(points, axis=1)

    rect[0] = points[np.argmin(sums)]
    rect[2] = points[np.argmax(sums)]
    rect[1] = points[np.argmin(differences)]
    rect[3] = points[np.argmax(differences)]

    return rect


def correct_perspective(gray):

    blurred = cv2.GaussianBlur(gray, (5, 5), 0)

    edges = cv2.Canny(blurred, 50, 150)

    kernel = np.ones((5, 5), np.uint8)

    edges = cv2.dilate(edges, kernel, iterations=1)

    contours, _ = cv2.findContours(
        edges,
        cv2.RETR_LIST,
        cv2.CHAIN_APPROX_SIMPLE
    )

    contours = sorted(
        contours,
        key=cv2.contourArea,
        reverse=True
    )[:20]

    image_area = gray.shape[0] * gray.shape[1]

    for contour in contours:

        perimeter = cv2.arcLength(contour, True)

        approximation = cv2.approxPolyDP(
            contour,
            0.02 * perimeter,
            True
        )

        if len(approximation) != 4:
            continue

        if cv2.contourArea(contour) < image_area * 0.15:
            continue

        if not cv2.isContourConvex(approximation):
            continue

        points = order_points(
            approximation.reshape(4, 2)
        )

        top_left, top_right, bottom_right, bottom_left = points

        width = int(max(
            np.linalg.norm(bottom_right - bottom_left),
            np.linalg.norm(top_right - top_left)
        ))

        height = int(max(
            np.linalg.norm(top_right - bottom_right),
            np.linalg.norm(top_left - bottom_left)
        ))

        if width < 100 or height < 100:
            continue

        destination = np.array([
            [0, 0],
            [width - 1, 0],
            [width - 1, height - 1],
            [0, height - 1]
        ], dtype=np.float32)

        matrix = cv2.getPerspectiveTransform(
            points,
            destination
        )

        warped = cv2.warpPerspective(
            gray,
            matrix,
            (width, height)
        )

        return warped

    # Jika struk tidak ditemukan, gunakan gambar asli
    return gray


def prepare_candidates(image):

    # Koreksi perspektif
    gray = correct_perspective(image)

    # Upscaling / pembatasan resolusi maksimum agar foto kamera besar tidak lambat
    if gray.shape[1] < 1400:

        scale = 1400 / gray.shape[1]

        gray = cv2.resize(
            gray,
            None,
            fx=scale,
            fy=scale,
            interpolation=cv2.INTER_CUBIC
        )

    elif gray.shape[1] > 2000:

        scale = 2000 / gray.shape[1]

        gray = cv2.resize(
            gray,
            None,
            fx=scale,
            fy=scale,
            interpolation=cv2.INTER_AREA
        )

    # Mengurangi noise
    denoised = cv2.fastNlMeansDenoising(
        gray,
        None,
        h=10,
        templateWindowSize=7,
        searchWindowSize=21
    )

    # CLAHE
    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    enhanced = clahe.apply(denoised)

    # Sharpening
    blurred = cv2.GaussianBlur(
        enhanced,
        (0, 0),
        2
    )

    sharpened = cv2.addWeighted(
        enhanced,
        1.5,
        blurred,
        -0.5,
        0
    )

    # Adaptive Threshold
    adaptive = cv2.adaptiveThreshold(
        sharpened,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        31,
        11
    )

    # Otsu Threshold
    _, otsu = cv2.threshold(
        sharpened,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )

    return {
        "enhanced": enhanced,
        "sharpened": sharpened,
        "adaptive": adaptive,
        "otsu": otsu
    }


def recognize_candidate(image, variant, psm):

    config = f"--oem 3 --psm {psm}"

    data = pytesseract.image_to_data(
        image,
        lang=OCR_LANG,
        config=config,
        output_type=pytesseract.Output.DICT
    )

    lines = {}
    words = []
    confidences = []

    for i, token in enumerate(data["text"]):

        token = token.strip()

        if not token:
            continue

        key = (
            data["block_num"][i],
            data["par_num"][i],
            data["line_num"][i]
        )

        lines.setdefault(key, []).append(token)
        words.append(token)

        try:
            confidence = float(data["conf"][i])

            if confidence >= 0:
                confidences.append(confidence)

        except (ValueError, TypeError):
            pass

    text = "\n".join(
        " ".join(tokens)
        for tokens in lines.values()
    )

    confidence = (
        sum(confidences) / len(confidences)
        if confidences
        else None
    )

    # Skor pemilihan, bukan probabilitas akurasi
    lower_text = text.lower()

    keywords = [
        "total",
        "harga",
        "rp",
        "waktu",
        "transaksi",
        "volume",
        "liter",
        "pertamina"
    ]

    keyword_count = sum(
        lower_text.count(keyword)
        for keyword in keywords
    )

    score = (
        (confidence or 0)
        + min(keyword_count, 6) * 2
        + min(len(words), 70) * 0.05
    )

    return {
        "text": text,
        "confidence": confidence,
        "variant": variant,
        "psm": psm,
        "score": score
    }

def has_valid_total_amount(text):

    for line in text.splitlines():

        match = re.search(
            r"\btotal\b",
            line,
            re.IGNORECASE
        )

        if not match:
            continue

        # Mengambil teks setelah kata Total
        remaining = line[match.end():]

        # Mengambil seluruh angka pada bagian total
        digits = re.sub(
            r"\D",
            "",
            remaining
        )

        if len(digits) >= 4:

            try:

                amount = int(digits)

                if amount >= 1000:
                    return True

            except ValueError:
                continue

    return False

def extract_text_from_image(image):

    image = ImageOps.exif_transpose(image).convert("RGB")

    rgb = np.array(image)

    bgr = cv2.cvtColor(
        rgb,
        cv2.COLOR_RGB2BGR
    )

    gray = cv2.cvtColor(
        bgr,
        cv2.COLOR_BGR2GRAY
    )

    candidates = prepare_candidates(gray)

    search_order = [
        ("enhanced", 6),
        ("enhanced", 4),
        ("adaptive", 4),
        ("adaptive", 6),
        ("sharpened", 6),
        ("sharpened", 4),
        ("otsu", 6),
        ("otsu", 4),
    ]

    results = []

    for name, psm in search_order:

        candidate = candidates[name]

        result = recognize_candidate(
            candidate,
            name,
            psm
        )

        results.append(result)

        fields = extract_fields(result["text"])
        confidence = result["confidence"] or 0

        # Berhenti lebih awal jika nominal dan tanggal sudah terbaca jelas
        if (
            fields["amount"] is not None
            and fields["date"] is not None
            and confidence >= 72
        ):
            return {
                "text": result["text"],
                "confidence": result["confidence"],
                "preprocessing": result["variant"],
                "psm": result["psm"]
            }

    if not results:
        raise RuntimeError("OCR tidak menghasilkan kandidat.")

    best = max(
        results,
        key=lambda result: (
            has_valid_total_amount(result["text"]),
            result["score"]
        )
    )

    return {
        "text": best["text"],
        "confidence": best["confidence"],
        "preprocessing": best["variant"],
        "psm": best["psm"]
    }


def extract_text_from_bytes(file_bytes):

    try:

        image = Image.open(
            io.BytesIO(file_bytes)
        )

        return extract_text_from_image(image)

    except pytesseract.TesseractNotFoundError as error:

        raise RuntimeError(
            "Tesseract OCR tidak ditemukan."
        ) from error

    except pytesseract.TesseractError as error:

        raise RuntimeError(
            f"OCR gagal: {error}"
        ) from error

    except Exception as error:

        raise RuntimeError(
            f"Gagal memproses gambar: {error}"
        ) from error
