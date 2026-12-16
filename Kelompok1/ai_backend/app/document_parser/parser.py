import io

from pathlib import Path

import pymupdf

from docx import Document

from openpyxl import load_workbook

from app.ocr.engine import (
    extract_text_from_bytes
)


def parse_image(file_bytes):

    result = extract_text_from_bytes(file_bytes)

    return {
        "text": result["text"],
        "ocr_used": True,
        "ocr_confidence": result["confidence"],
        "file_type": "image"
    }


def parse_pdf(file_bytes):

    pdf = pymupdf.open(
        stream=file_bytes,
        filetype="pdf"
    )

    extracted_pages = []

    confidence_values = []

    ocr_used = False

    for page in pdf:

        text = page.get_text("text").strip()

        # Jika PDF tidak memiliki teks digital,
        # halaman diproses menggunakan OCR.
        if len(text) < 30:

            pixmap = page.get_pixmap(
                matrix=pymupdf.Matrix(2, 2),
                alpha=False
            )

            image_bytes = pixmap.tobytes("png")

            result = extract_text_from_bytes(
                image_bytes
            )

            text = result["text"]

            ocr_used = True

            if result["confidence"] is not None:

                confidence_values.append(
                    result["confidence"]
                )

        extracted_pages.append(text)

    pdf.close()

    return {
        "text": "\n".join(extracted_pages),
        "ocr_used": ocr_used,
        "ocr_confidence": (
            sum(confidence_values) / len(confidence_values)
            if confidence_values
            else None
        ),
        "file_type": "pdf"
    }


def parse_docx(file_bytes):

    document = Document(
        io.BytesIO(file_bytes)
    )

    extracted = []

    # Membaca paragraf
    for paragraph in document.paragraphs:

        text = paragraph.text.strip()

        if text:
            extracted.append(text)

    # Membaca tabel
    for table in document.tables:

        for row in table.rows:

            values = []

            for cell in row.cells:

                values.append(
                    cell.text.strip()
                )

            extracted.append(
                " | ".join(values)
            )

    return {
        "text": "\n".join(extracted),
        "ocr_used": False,
        "ocr_confidence": None,
        "file_type": "docx"
    }


def parse_excel(file_bytes):

    workbook = load_workbook(
        io.BytesIO(file_bytes),
        data_only=True,
        read_only=True
    )

    extracted = []

    for sheet in workbook.worksheets:

        extracted.append(
            f"[SHEET: {sheet.title}]"
        )

        for row in sheet.iter_rows(
            values_only=True
        ):

            values = []

            for cell in row:

                if cell is not None:
                    values.append(str(cell))

            if values:

                extracted.append(
                    " | ".join(values)
                )

    workbook.close()

    return {
        "text": "\n".join(extracted),
        "ocr_used": False,
        "ocr_confidence": None,
        "file_type": "excel"
    }


def extract_document(filename, file_bytes):

    extension = Path(filename).suffix.lower()

    if extension in {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    }:

        return parse_image(file_bytes)

    elif extension == ".pdf":

        return parse_pdf(file_bytes)

    elif extension == ".docx":

        return parse_docx(file_bytes)

    elif extension in {
        ".xlsx",
        ".xlsm"
    }:

        return parse_excel(file_bytes)

    else:

        raise ValueError(
            f"Format file tidak didukung: {extension}"
        )