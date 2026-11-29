package com.keling.app.teachback

import android.provider.OpenableColumns
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream

private class AttachmentFileReadException(message: String) : Exception(message)

@Composable fun TeachbackAttachmentPanel(vm: TeachbackViewModel, enabled: Boolean) {
    val state by vm.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val session = state.current ?: return
    val caps = state.attachmentCapabilities
    var selectedFile by remember(session.id) { mutableStateOf<String?>(null) }
    var libraryOpen by remember(session.id) { mutableStateOf(false) }
    var pickSession by remember { mutableStateOf<String?>(null) }
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        val target = pickSession; pickSession = null
        if (uri != null && target != null && caps != null) {
            val localId = vm.beginAttachmentRead(target)
            if (localId != null) scope.launch {
                try {
                    val input = withContext(Dispatchers.IO) {
                        val resolver = context.contentResolver
                        val name = resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor -> if (cursor.moveToFirst()) cursor.getString(0) else null } ?: "附件"
                        val bytes = resolver.openInputStream(uri)?.use { stream ->
                            val out = ByteArrayOutputStream(); val buffer = ByteArray(8192)
                            while (true) { val read = stream.read(buffer); if (read < 0) break
                                if (out.size() + read > caps.maxFileBytes) throw AttachmentFileReadException("文件超过 ${caps.maxFileBytes / 1024} KiB，请拆分后选择")
                                out.write(buffer, 0, read)
                            }; out.toByteArray()
                        } ?: throw AttachmentFileReadException("无法读取这个文件，请重新选择")
                        val mime = resolver.getType(uri)
                        try { teachbackAttachmentInput(name, mime, bytes, caps) }
                        catch (e: IllegalArgumentException) { throw AttachmentFileReadException(e.message ?: "文件内容无法读取") }
                    }
                    vm.finishAttachmentRead(target, localId, input)
                } catch (e: CancellationException) { vm.finishAttachmentRead(target, localId, null, "文件读取已暂停，请移除后重新选择"); throw e }
                catch (e: Exception) { vm.finishAttachmentRead(target, localId, null, if (e is AttachmentFileReadException) e.message else "文件读取失败，请移除后重新选择") }
            }
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("配合讲解的文件", style = MaterialTheme.typography.titleMedium)
        if (state.capabilitiesLoading) LinearProgressIndicator(Modifier.fillMaxWidth())
        state.attachmentServiceError?.let { Text(it, color = MaterialTheme.colorScheme.error); TextButton(onClick = { vm.loadAttachmentCapabilities(true) }) { Text("刷新附件服务") } }
        if (caps != null && caps.formats.isEmpty()) Text("附件解析暂未启用", style = MaterialTheme.typography.bodySmall)
        if (caps != null && caps.formats.isNotEmpty()) {
            Text("${caps.formats.joinToString(" / ") { attachmentFormatLabel(it) }} · 每份 ${caps.maxFileBytes / 1024} KiB 以内", style = MaterialTheme.typography.bodySmall)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { pickSession = session.id; launcher.launch(caps.formats.mapNotNull { teachbackAttachmentMimeTypes[it] }.toTypedArray()) }, enabled = enabled && !state.busy && state.draft.attachments.size < caps.maxAttachments, modifier = Modifier.weight(1f)) { Text("选择文件") }
                if (state.attachmentLibrary[session.id].orEmpty().any { it.status == "READY" }) OutlinedButton(onClick = { libraryOpen = true }, enabled = enabled && !state.busy && state.draft.attachments.size < caps.maxAttachments, modifier = Modifier.weight(1f)) { Text("本档文件") }
            }
        }
        state.draft.attachments.forEach { file -> key(file.localId) {
            OutlinedCard { Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(file.name, style = MaterialTheme.typography.titleSmall)
                val item = file.attachment
                Text(when { file.loading && item == null -> "正在读取与上传"; item?.status == "PARSING" -> "正在解析"; item?.status == "READY" -> if (item.extraction == "vision") "图像解析文字已返回" else "文字解析已返回"; item?.status == "CANCELLED" -> "解析已取消"; else -> "解析未完成" }, style = MaterialTheme.typography.bodySmall)
                if (file.loading) LinearProgressIndicator(Modifier.fillMaxWidth())
                (file.error ?: item?.error?.message)?.let { Text(it, color = MaterialTheme.colorScheme.error) }
                item?.warnings.orEmpty().forEach { Text(it, style = MaterialTheme.typography.bodySmall) }
                if (item?.status == "READY") {
                    Text("已选 ${file.spanIds.size} 段 · ${teachbackSelectedChars(listOf(file))} 字元", style = MaterialTheme.typography.bodySmall)
                    TextButton(onClick = { vm.markNotesViewed(); selectedFile = file.localId }, enabled = !state.busy && !file.loading) { Text("预览并选择片段") }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (!file.loading && (file.error != null || item?.status != "READY")) TextButton(onClick = { vm.retryAttachment(file.localId) }, enabled = !state.busy && file.input != null) { Text(if (item?.status == "PARSING") "刷新解析" else "重试解析") }
                    if (item?.status == "PARSING") TextButton(onClick = { vm.cancelAttachment(file.localId) }, enabled = !state.busy) { Text("取消解析") }
                    TextButton(onClick = { vm.removeAttachment(file.localId) }, enabled = !state.busy) { Text("移除选择") }
                }
            } }
        } }
        if (state.draft.attachments.isNotEmpty()) Text("本次选用 ${teachbackSelectedChars(state.draft.attachments)} / ${caps?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS} 字元，讲解仅使用勾选片段。", style = MaterialTheme.typography.bodySmall)
    }
    val file = state.draft.attachments.find { it.localId == selectedFile }
    val attachment = file?.attachment
    if (file != null && attachment?.status == "READY") AlertDialog(onDismissRequest = { selectedFile = null }, title = { Text(file.name) }, text = {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("勾选要配合这次讲解的片段 · ${teachbackSelectedChars(state.draft.attachments)} / ${caps?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS} 字元")
            state.error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
            LazyColumn(Modifier.heightIn(max = 420.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                items(attachment.spans, key = { it.id }) { span ->
                    val body = attachment.spanText(span)
                    Column { Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(span.id in file.spanIds, { vm.selectAttachmentSpan(file.localId, span.id, it) }, enabled = enabled && !state.busy && body != null)
                        Text(attachmentSpanLabel(span.page, span.ordinal), style = MaterialTheme.typography.labelLarge)
                    }; Text(body ?: "此片段暂无法读取，请刷新解析", style = MaterialTheme.typography.bodyMedium) }
                }
            }
        }
    }, confirmButton = { TextButton(onClick = { selectedFile = null }) { Text("保留选择") } })
    if (libraryOpen) AlertDialog(onDismissRequest = { libraryOpen = false }, title = { Text("本档文件") }, text = {
        Column(Modifier.heightIn(max = 400.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            state.attachmentLibrary[session.id].orEmpty().filter { it.status == "READY" }.forEach { item ->
                OutlinedButton(onClick = { vm.addExistingAttachment(item.id); libraryOpen = false }, enabled = state.draft.attachments.none { it.attachment?.id == item.id }) { Text(item.name) }
            }
        }
    }, confirmButton = { TextButton(onClick = { libraryOpen = false }) { Text("返回讲解") } })
}

internal fun attachmentFormatLabel(format: String): String = when (format) { "TEXT" -> "TXT"; "MARKDOWN" -> "Markdown"; else -> format }
internal fun attachmentSpanLabel(page: Int?, ordinal: Int): String = if (page != null) "第 $page 页 · 片段 ${ordinal + 1}" else "片段 ${ordinal + 1}"

@Composable fun TeachbackTurnAttachments(files: List<TeachbackAttachmentSnapshot>, onView: () -> Unit) {
    if (files.isEmpty()) return
    var expanded by remember(files) { mutableStateOf(false) }
    TextButton(onClick = { if (!expanded) onView(); expanded = !expanded }) { Text(if (expanded) "收起本次文件片段" else "查看本次使用的 ${files.size} 份文件") }
    if (expanded) files.forEach { file ->
        Text(file.name, style = MaterialTheme.typography.titleSmall)
        Text("${attachmentFormatLabel(file.format)} · 选用 ${file.spans.sumOf { it.text.length }} 字元", style = MaterialTheme.typography.bodySmall)
        file.warnings.forEach { Text(it, style = MaterialTheme.typography.bodySmall) }
        file.spans.forEachIndexed { index, span -> Text((span.page?.let { "第 $it 页 · " } ?: "") + "所选片段 ${index + 1}", style = MaterialTheme.typography.labelLarge); Text(span.text) }
    }
}
