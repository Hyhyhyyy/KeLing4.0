package com.keling.app.planet

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.keling.app.network.*
import com.keling.app.ui.components.*

private val recoveryNavy = Color(0xFF173448)
private val recoveryCream = Color(0xFFFFF3D5)
private val recoveryMint = Color(0xFF9BE2CD)

@Composable internal fun PlanetRecoveryPanel(state: PlanetUiState, onEdit: (PlanetRecoveryForm) -> Unit, onRetry: () -> Unit, onReport: () -> Unit, onConfigure: () -> Unit) {
    val failure = state.generationFailure ?: return
    val attempt = state.generationAttempt ?: return
    val safe = PlanetReportedFailure.from(failure).safe()
    val route = planetRecoveryRoute(safe)
    val enabled = !state.busy && !state.reportBusy
    Surface(color = recoveryNavy, contentColor = recoveryCream, shape = RoundedCornerShape(18.dp)) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) { Text(route.title, style = MaterialTheme.typography.headlineSmall); Text(attempt.subject, style = MaterialTheme.typography.titleMedium, color = recoveryMint) }
                StellarArt("mascot_mentor", null, Modifier.size(64.dp))
            }
            Text(safe.message, style = MaterialTheme.typography.bodyLarge)
            Text(safe.suggestion, style = MaterialTheme.typography.bodyMedium)
            if (safe.category in setOf("configuration", "access")) {
                if (safe.code != "AUTH_REQUIRED") TextButton(onClick = onConfigure, enabled = enabled, colors = ButtonDefaults.textButtonColors(contentColor = recoveryMint)) { Text("配置自己的模型") }
            } else PlanetRecoveryEditor(attempt.subject, state.recoveryForm, enabled, onEdit, dark = true)
            Text("保留主题、基础与题量，重新联网检索并生成。", style = MaterialTheme.typography.bodySmall)
            Button(onClick = onRetry, enabled = enabled, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = recoveryMint, contentColor = recoveryNavy)) {
                Text(route.action); Spacer(Modifier.width(8.dp)); StellarArrow(Modifier.size(28.dp))
            }
            if (state.recordedReport?.status == "recorded") Text(PLANET_REPORT_RECORDED, color = recoveryMint)
            else TextButton(onClick = onReport, enabled = enabled, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.textButtonColors(contentColor = recoveryCream)) {
                Text(if (state.reportBusy) "正在保存记录…" else "保存待探索记录")
            }
            state.reportError?.let { Text(it, color = recoveryCream) }
        }
    }
}

@Composable internal fun PlanetRecoveryEditor(subject: String, form: PlanetRecoveryForm, enabled: Boolean, onEdit: (PlanetRecoveryForm) -> Unit, dark: Boolean = false) {
    val fieldColors = if (dark) OutlinedTextFieldDefaults.colors(
        focusedTextColor = recoveryCream, unfocusedTextColor = recoveryCream, disabledTextColor = recoveryCream.copy(alpha = .6f),
        focusedLabelColor = recoveryMint, unfocusedLabelColor = recoveryCream, cursorColor = recoveryMint,
        focusedPlaceholderColor = recoveryCream.copy(alpha = .7f), unfocusedPlaceholderColor = recoveryCream.copy(alpha = .7f),
        focusedSupportingTextColor = recoveryCream, unfocusedSupportingTextColor = recoveryCream,
        focusedBorderColor = recoveryMint, unfocusedBorderColor = recoveryMint.copy(alpha = .5f),
    ) else OutlinedTextFieldDefaults.colors()
    if (subject.contains("飞盘")) {
        Text("你想探索哪种飞盘？", style = MaterialTheme.typography.titleSmall)
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf("团队", "掷准", "其他").forEach { label ->
                OutlinedButton(onClick = {
                    val value = when (label) { "团队" -> "这里的飞盘指团队飞盘。"; "掷准" -> "这里的飞盘指掷准飞盘。"; else -> "这里的飞盘指：" }
                    val remaining = form.clarification.replace(Regex("^这里的飞盘指[^\n]*\n?"), "")
                    onEdit(form.copy(clarification = (value + "\n" + remaining).take(1200)))
                }, enabled = enabled, modifier = Modifier.weight(1f), contentPadding = PaddingValues(horizontal = 6.dp), colors = ButtonDefaults.outlinedButtonColors(contentColor = if (dark) recoveryMint else MaterialTheme.colorScheme.primary)) { Text(label) }
            }
        }
    }
    OutlinedTextField(form.clarification, { onEdit(form.copy(clarification = it.take(1200))) }, enabled = enabled, label = { Text("语境与学习要求") },
        placeholder = { Text("这里指什么？这次想弄懂什么？") }, modifier = Modifier.fillMaxWidth(), minLines = 2, maxLines = 6, colors = fieldColors)
    OutlinedTextField(form.anchorText, { onEdit(form.copy(anchorText = it.take(6200))) }, enabled = enabled, label = { Text(com.keling.app.ui.components.readableCopy("资料链接 · 每行一条，最多 3 条")) },
        supportingText = { Text("每条规范化后最多 300 字符") }, modifier = Modifier.fillMaxWidth(), minLines = 2, maxLines = 5, colors = fieldColors)
}

@Composable internal fun PlanetReportCard(report: PlanetGenerationReport, enabled: Boolean, onRestore: () -> Unit) {
    OutlinedCard {
        Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(report.subject, style = MaterialTheme.typography.titleLarge)
            Text("待探索 · ${report.level} · ${report.questionCount} 题", style = MaterialTheme.typography.bodyMedium)
            Text(report.failure.safe().message, style = MaterialTheme.typography.bodySmall)
            Text(report.createdAt.take(10), style = MaterialTheme.typography.labelMedium)
            OutlinedButton(onClick = onRestore, enabled = enabled) { Text("恢复探索设置"); Spacer(Modifier.width(8.dp)); StellarArrow(Modifier.size(26.dp)) }
        }
    }
}
