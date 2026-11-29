package com.keling.app.teachback

import java.nio.ByteBuffer
import java.nio.charset.CodingErrorAction
import java.util.Base64
import java.util.UUID

const val TEACHBACK_ATTACHMENT_MAX_BYTES = 512 * 1024
const val TEACHBACK_ATTACHMENT_MAX_COUNT = 3
const val TEACHBACK_ATTACHMENT_MAX_CHARS = 6000
val teachbackAttachmentMimeTypes = mapOf(
    "TEXT" to "text/plain", "MARKDOWN" to "text/markdown", "PDF" to "application/pdf",
    "DOCX" to "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "PNG" to "image/png", "JPEG" to "image/jpeg"
)
val teachbackAttachmentErrorMessages = mapOf(
    "TEACHBACK_ATTACHMENT_INVALID" to "文件内容与格式不符，请重新选择原文件",
    "TEACHBACK_ATTACHMENT_TOO_LARGE" to "文件超过读取范围，请压缩图片或按章节拆分",
    "TEACHBACK_ATTACHMENT_UNSUPPORTED" to "当前无法读取这种文件，可先使用 TXT、Markdown 或文字 PDF",
    "TEACHBACK_ATTACHMENT_LIMIT" to "本档案最多保留 30 份附件，请另开教学档案",
    "TEACHBACK_ATTACHMENT_NOT_READY" to "请等附件读取完成并预览后再发送讲解",
    "TEACHBACK_ATTACHMENT_SELECTION_INVALID" to "附件版本或片段未能对应，请重新预览选择",
    "TEACHBACK_ATTACHMENT_SELECTION_LIMIT" to "每次最多选 3 份附件、合计 6000 字元，请缩小本次讲解范围",
    "TEACHBACK_ATTACHMENT_PARSE_FAILED" to "未能可靠读取这份文件，请检查文件或改用文字内容；未将其作为教学依据",
    "NO_TEXT" to "未读到可用文字，请改用可辨认的图片或文字文件",
    "PDF_TIMEOUT" to "PDF 解析超时，请拆分文件后重试",
    "PDF_PARSE_FAILED" to "PDF 无法解析，请检查是否加密或损坏",
    "CONTENT_TOO_LARGE" to "提取文字超过 10 万字元，请按章节拆分",
    "INVALID_RESPONSE" to "文件读取结果不完整或格式异常，未作为教学依据，请重新解析"
)

data class TeachbackDraftAttachment(
    val localId: String,
    val name: String,
    val input: TeachbackAttachmentInput? = null,
    val attachment: TeachbackAttachment? = null,
    val spanIds: List<String> = emptyList(),
    val loading: Boolean = false,
    val error: String? = null
)

fun TeachbackAttachmentCapabilities.safe(): TeachbackAttachmentCapabilities = copy(
    formats = formats.filter { it in teachbackAttachmentMimeTypes }.distinct(),
    maxFileBytes = maxFileBytes.coerceIn(1, TEACHBACK_ATTACHMENT_MAX_BYTES),
    maxAttachments = maxAttachments.coerceIn(1, TEACHBACK_ATTACHMENT_MAX_COUNT),
    maxSelectedChars = maxSelectedChars.coerceIn(1, TEACHBACK_ATTACHMENT_MAX_CHARS)
)

fun teachbackAttachmentInput(name: String, mime: String?, bytes: ByteArray, capabilities: TeachbackAttachmentCapabilities): TeachbackAttachmentInput {
    val limits = capabilities.safe()
    require(bytes.isNotEmpty() && bytes.size <= limits.maxFileBytes) { "文件为空或超过 ${limits.maxFileBytes / 1024} KiB，请拆分后选择" }
    val extension = name.substringAfterLast('.', "").lowercase()
    val format = when (extension) {
        "txt" -> "TEXT"; "md", "markdown" -> "MARKDOWN"; "pdf" -> "PDF"; "docx" -> "DOCX"; "png" -> "PNG"; "jpg", "jpeg" -> "JPEG"
        else -> teachbackAttachmentMimeTypes.entries.find { it.value == mime }?.key
    }
    require(format != null && format in limits.formats) { "此格式的解析尚未启用，请选择当前可用格式" }
    val title = name.trim().take(180)
    require(title.isNotEmpty()) { "文件名不可为空" }
    if (format == "TEXT" || format == "MARKDOWN") {
        val text = try { Charsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT).decode(ByteBuffer.wrap(bytes)).toString() }
        catch (_: Exception) { throw IllegalArgumentException("TXT / Markdown 需要 UTF-8 编码，请转换后重试") }
        require(text.isNotBlank()) { "文件没有可用文字" }
        return TeachbackAttachmentInput(UUID.randomUUID().toString(), title, format, text = text)
    }
    return TeachbackAttachmentInput(UUID.randomUUID().toString(), title, format, base64 = Base64.getEncoder().encodeToString(bytes))
}

fun TeachbackAttachment.spanText(span: TeachbackAttachmentSpan): String? {
    val value = content ?: return null
    if (span.startUtf16 < 0 || span.endUtf16 <= span.startUtf16 || span.endUtf16 > value.length) return null
    return value.substring(span.startUtf16, span.endUtf16)
}

fun teachbackAttachmentSelections(files: List<TeachbackDraftAttachment>, limit: Int = TEACHBACK_ATTACHMENT_MAX_CHARS): List<TeachbackAttachmentSelection>? {
    if (files.size > TEACHBACK_ATTACHMENT_MAX_COUNT) return null
    var chars = 0
    val selections = files.map { file ->
        val item = file.attachment ?: return null
        if (file.loading || file.error != null || item.status != "READY" || item.contentHash.isNullOrBlank() || file.spanIds.isEmpty() || file.spanIds.distinct().size != file.spanIds.size) return null
        val spans = file.spanIds.map { id -> item.spans.singleOrNull { it.id == id } ?: return null }
        for (span in spans) chars += item.spanText(span)?.length ?: return null
        TeachbackAttachmentSelection(item.id, item.contentHash, spans.map { it.id })
    }
    return selections.takeIf { chars <= limit.coerceIn(1, TEACHBACK_ATTACHMENT_MAX_CHARS) && it.map { s -> s.attachmentId }.distinct().size == it.size }
}

fun teachbackSelectedChars(files: List<TeachbackDraftAttachment>): Int = files.sumOf { file ->
    file.attachment?.let { item -> item.spans.filter { it.id in file.spanIds }.sumOf { item.spanText(it)?.length ?: 0 } } ?: 0
}
