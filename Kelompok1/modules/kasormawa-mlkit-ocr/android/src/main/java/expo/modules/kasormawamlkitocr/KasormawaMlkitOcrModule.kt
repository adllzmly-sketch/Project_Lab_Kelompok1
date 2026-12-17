package expo.modules.kasormawamlkitocr

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Rect
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.util.Base64
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.Text
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.concurrent.Executors
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

private data class ReceiptLineItem(
  val text: String,
  val left: Int,
  val centerY: Float,
  val height: Float
)

private data class FormattedVisionText(
  val text: String,
  val rawText: String,
  val confidence: Double?,
  val blockCount: Int,
  val lineCount: Int
)

class KasormawaMlkitOcrModule : Module() {
  private val pdfExecutor = Executors.newSingleThreadExecutor()

  override fun definition() = ModuleDefinition {
    Name("KasormawaMlkitOcr")

    OnDestroy {
      pdfExecutor.shutdown()
    }

    AsyncFunction("recognizeTextAsync") { imageUri: String, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject(
          "ERR_NO_REACT_CONTEXT",
          "React context Android tidak tersedia untuk menjalankan OCR.",
          null
        )
        return@AsyncFunction
      }

      val parsedUri = try {
        parseUri(imageUri)
      } catch (e: Exception) {
        promise.reject("ERR_INVALID_URI", "URI bukti transaksi tidak valid: ${e.message}", e)
        return@AsyncFunction
      }

      val inputImage = try {
        InputImage.fromFilePath(context, parsedUri)
      } catch (e: Exception) {
        promise.reject(
          "ERR_IMAGE_READ",
          "Gagal membaca gambar bukti transaksi: ${e.message}",
          e
        )
        return@AsyncFunction
      }

      val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)

      recognizer.process(inputImage)
        .addOnSuccessListener { visionText ->
          try {
            val formatted = formatVisionTextResult(visionText)
            promise.resolve(
              mapOf(
                "text" to formatted.text,
                "rawText" to formatted.rawText,
                "confidence" to formatted.confidence,
                "blockCount" to formatted.blockCount,
                "lineCount" to formatted.lineCount
              )
            )
          } catch (e: Exception) {
            promise.reject("ERR_OCR_FORMAT", "Gagal memproses hasil OCR: ${e.message}", e)
          } finally {
            recognizer.close()
          }
        }
        .addOnFailureListener { error ->
          recognizer.close()
          promise.reject(
            "ERR_MLKIT_OCR",
            error.message ?: "Google ML Kit OCR gagal memproses gambar.",
            error
          )
        }
    }

    AsyncFunction("extractPdfTextAsync") { pdfUri: String, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject(
          "ERR_NO_REACT_CONTEXT",
          "React context Android tidak tersedia untuk memproses PDF.",
          null
        )
        return@AsyncFunction
      }

      pdfExecutor.execute {
        var tempCopy: File? = null
        var pfd: ParcelFileDescriptor? = null
        var renderer: PdfRenderer? = null
        val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)

        try {
          val parsedUri = parseUri(pdfUri)
          val fileHandle = openPdfFileDescriptor(context, parsedUri)
          tempCopy = fileHandle.second
          pfd = fileHandle.first
          renderer = PdfRenderer(pfd)

          val totalPages = renderer.pageCount
          if (totalPages <= 0) {
            promise.reject("ERR_EMPTY_PDF", "Dokumen PDF tidak memiliki halaman.", null)
            return@execute
          }

          val maxPages = min(totalPages, 15)
          val pageTexts = mutableListOf<String>()
          val pageConfidences = mutableListOf<Double>()

          for (pageIndex in 0 until maxPages) {
            val page = renderer.openPage(pageIndex)
            var bitmap: Bitmap? = null
            try {
              val baseWidth = max(1, page.width)
              val baseHeight = max(1, page.height)
              val scale = min(2.0f, 2200f / max(baseWidth, baseHeight).toFloat())
              val targetWidth = max(1, (baseWidth * scale).roundToInt())
              val targetHeight = max(1, (baseHeight * scale).roundToInt())

              bitmap = Bitmap.createBitmap(targetWidth, targetHeight, Bitmap.Config.ARGB_8888)
              val canvas = Canvas(bitmap)
              canvas.drawColor(Color.WHITE)

              page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)

              val inputImage = InputImage.fromBitmap(bitmap, 0)
              val visionText = Tasks.await(recognizer.process(inputImage))
              val formatted = formatVisionTextResult(visionText)
              if (formatted.text.isNotBlank()) {
                pageTexts.add(formatted.text)
              }
              if (formatted.confidence != null) {
                pageConfidences.add(formatted.confidence)
              }
            } finally {
              bitmap?.recycle()
              page.close()
            }
          }

          val averageConfidence = if (pageConfidences.isNotEmpty()) {
            pageConfidences.average()
          } else {
            null
          }

          promise.resolve(
            mapOf(
              "text" to pageTexts.joinToString("\n"),
              "confidence" to averageConfidence,
              "pageCount" to totalPages,
              "processedPages" to maxPages,
              "ocrUsed" to true
            )
          )
        } catch (e: Exception) {
          promise.reject(
            "ERR_PDF_EXTRACT",
            "Gagal mengekstrak teks PDF di perangkat: ${e.message}",
            e
          )
        } finally {
          try {
            recognizer.close()
          } catch (_: Exception) {
          }
          try {
            renderer?.close()
          } catch (_: Exception) {
          }
          try {
            pfd?.close()
          } catch (_: Exception) {
          }
          try {
            tempCopy?.delete()
          } catch (_: Exception) {
          }
        }
      }
    }

    AsyncFunction("readUriBytesBase64Async") { uriString: String, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject(
          "ERR_NO_REACT_CONTEXT",
          "React context Android tidak tersedia untuk membaca dokumen.",
          null
        )
        return@AsyncFunction
      }

      pdfExecutor.execute {
        try {
          val parsedUri = parseUri(uriString)
          val bytes = if (parsedUri.scheme == "content") {
            context.contentResolver.openInputStream(parsedUri)?.use { it.readBytes() }
              ?: throw IllegalStateException("Tidak dapat membuka stream content URI.")
          } else {
            val filePath = parsedUri.path ?: throw IllegalArgumentException("Path file tidak valid.")
            File(filePath).readBytes()
          }

          promise.resolve(Base64.encodeToString(bytes, Base64.NO_WRAP))
        } catch (e: Exception) {
          promise.reject(
            "ERR_READ_URI_BYTES",
            "Gagal membaca file dokumen: ${e.message}",
            e
          )
        }
      }
    }
  }

  private fun parseUri(rawUri: String): Uri {
    return when {
      rawUri.startsWith("content://") || rawUri.startsWith("file://") -> Uri.parse(rawUri)
      else -> Uri.fromFile(File(rawUri))
    }
  }

  private fun openPdfFileDescriptor(
    context: Context,
    uri: Uri
  ): Pair<ParcelFileDescriptor, File?> {
    if (uri.scheme == "file" && uri.path != null) {
      val file = File(uri.path!!)
      if (!file.exists()) {
        throw IllegalStateException("File PDF tidak ditemukan: ${file.absolutePath}")
      }
      return Pair(ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY), null)
    }

    val tempFile = File.createTempFile("kasormawa_pdf_", ".pdf", context.cacheDir)
    val copied = context.contentResolver.openInputStream(uri)?.use { input ->
      tempFile.outputStream().use { output ->
        input.copyTo(output)
      }
      true
    } ?: false

    if (!copied || !tempFile.exists() || tempFile.length() == 0L) {
      tempFile.delete()
      throw IllegalStateException("File PDF kosong atau tidak dapat dibaca.")
    }

    return Pair(
      ParcelFileDescriptor.open(tempFile, ParcelFileDescriptor.MODE_READ_ONLY),
      tempFile
    )
  }

  private fun formatVisionTextResult(visionText: Text): FormattedVisionText {
    val lineItems = mutableListOf<ReceiptLineItem>()
    val confidences = mutableListOf<Double>()

    for (block in visionText.textBlocks) {
      for (line in block.lines) {
        val text = line.text.trim()
        if (text.isEmpty()) continue

        val box: Rect? = line.boundingBox
        if (box != null) {
          lineItems.add(
            ReceiptLineItem(
              text = text,
              left = box.left,
              centerY = box.exactCenterY(),
              height = max(1, box.height()).toFloat()
            )
          )
        }

        val lineConf = line.confidence
        if (lineConf > 0f && lineConf <= 1f) {
          confidences.add(lineConf.toDouble())
        } else {
          for (element in line.elements) {
            val elConf = element.confidence
            if (elConf > 0f && elConf <= 1f) {
              confidences.add(elConf.toDouble())
            }
          }
        }
      }
    }

    val reconstructedText = if (lineItems.isNotEmpty()) {
      buildRowAlignedText(lineItems)
    } else {
      visionText.text
    }

    val averageConfidence: Double? = if (confidences.isNotEmpty()) {
      confidences.average() * 100.0
    } else {
      null
    }

    return FormattedVisionText(
      text = reconstructedText,
      rawText = visionText.text,
      confidence = averageConfidence,
      blockCount = visionText.textBlocks.size,
      lineCount = lineItems.size
    )
  }

  private fun buildRowAlignedText(items: List<ReceiptLineItem>): String {
    val sorted = items.sortedWith(compareBy<ReceiptLineItem> { it.centerY }.thenBy { it.left })
    val rows = mutableListOf<MutableList<ReceiptLineItem>>()
    val rowCenterYs = mutableListOf<Float>()

    for (item in sorted) {
      var placed = false
      for (i in rows.indices) {
        val avgHeight = rows[i].map { it.height }.average().toFloat()
        val tolerance = max(12f, max(avgHeight, item.height) * 0.55f)
        if (abs(item.centerY - rowCenterYs[i]) <= tolerance) {
          rows[i].add(item)
          rowCenterYs[i] = rows[i].map { it.centerY }.average().toFloat()
          placed = true
          break
        }
      }
      if (!placed) {
        rows.add(mutableListOf(item))
        rowCenterYs.add(item.centerY)
      }
    }

    return rows.joinToString("\n") { row ->
      row.sortedBy { it.left }.joinToString(" ") { it.text }
    }
  }
}
