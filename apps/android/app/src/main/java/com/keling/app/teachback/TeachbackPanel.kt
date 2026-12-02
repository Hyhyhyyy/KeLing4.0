package com.keling.app.teachback

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.keling.app.planet.PlanetRecord
import com.keling.app.planet.planetSourceLink
import com.keling.app.ui.components.*

@Composable fun TeachbackPanel(vm: TeachbackViewModel, planet: PlanetRecord, regionId: String, enabled: Boolean) {
    LaunchedEffect(planet.id, regionId) { vm.open(planet, regionId) }
    DisposableEffect(vm, planet.id, regionId) { onDispose { vm.pause() } }
    TeachbackContent(vm, enabled)
}

@Composable fun TeachbackNodePanel(vm: TeachbackViewModel, courseId: String, node: com.keling.app.learning.NodeMastery, planet: PlanetRecord?, regionId: String?, enabled: Boolean, onReview: () -> Unit) {
    val state by vm.state.collectAsStateWithLifecycle()
    LaunchedEffect(courseId, node.id, node.fingerprint) { vm.openNode(courseId, node.content(), planet, regionId) }
    DisposableEffect(vm, courseId, node.id) { onDispose { vm.pause() } }
    LaunchedEffect(state.current?.id, state.current?.version) { if (state.current?.phase == "review" && state.current?.status == "READY") onReview() }
    Text("本次教星芽：${node.name}", style = MaterialTheme.typography.titleLarge)
    TeachbackContent(vm, enabled)
}

@Composable private fun TeachbackContent(vm: TeachbackViewModel, enabled: Boolean) {
    val state by vm.state.collectAsStateWithLifecycle()
    var showNotes by remember(state.current?.id) { mutableStateOf(false) }
    var showArchive by remember(state.current?.id) { mutableStateOf(false) }
    val session = state.current
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)) {
            Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                StellarHeading("这次，换你教星芽", mascot = 1, compact = true, style = MaterialTheme.typography.titleLarge)
                Text(com.keling.app.ui.components.readableCopy("你是老师，星芽是学员。讲清原因，回应疑问，再换一个情境试着解释。"), style = MaterialTheme.typography.bodyLarge)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("讲解", Modifier.weight(1f)); StellarArrow(Modifier.size(26.dp)); Text("补讲", Modifier.weight(1f)); StellarArrow(Modifier.size(26.dp)); Text("迁移", Modifier.weight(1f))
                }
            }
        }
        state.error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = vm::refresh, enabled = !state.busy, modifier = Modifier.weight(1f)) { Text("刷新档案") }
            OutlinedButton(onClick = { showArchive = !showArchive }, enabled = state.sessions.isNotEmpty(), modifier = Modifier.weight(1f)) { Text(if (showArchive) "收起档案" else "教学档案") }
        }
        if (showArchive) state.sessions.forEach { item ->
            OutlinedCard(onClick = { vm.select(item.id) }, enabled = !state.busy) {
                Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${item.regionTitle} · 第 ${item.round} 轮", style = MaterialTheme.typography.titleMedium)
                    Text("${teachbackPhaseLabel(item.phase)} · ${item.updatedAt.take(16).replace('T', ' ')} UTC", style = MaterialTheme.typography.bodySmall)
                }
            }
        }
        if (state.busy) LinearProgressIndicator(Modifier.fillMaxWidth())
        if (session == null) {
            StellarActionButton("我来当老师", vm::start, Modifier.fillMaxWidth(), enabled && !state.busy)
        } else {
            Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("${session.regionTitle} · 第 ${session.round} 轮", style = MaterialTheme.typography.titleLarge)
                Text(teachbackPhaseLabel(session.phase), color = MaterialTheme.colorScheme.primary)
                if (session.sourceStatus == "STALE") Text("讲义已更新。这份档案保留供回看，新建档案后可继续教。", color = MaterialTheme.colorScheme.error)
                if (session.sourceStatus == "SNAPSHOT") Text("本次使用创建档案时的讲义", style = MaterialTheme.typography.bodySmall)
                TextButton(onClick = { vm.markNotesViewed(); showNotes = true }) { Text("查看本次讲义") }
            } }
            session.turns.forEach { turn -> key(turn.id) {
                Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("我 · 老师 / 第 ${turn.round} 轮 · ${teachbackPhaseLabel(turn.phase)}", style = MaterialTheme.typography.titleMedium)
                    Text(turn.studentText)
                    Text(if (turn.usedNotes) "参考了讲义或文件" else "本次未标记参考资料", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
                    TeachbackTurnAttachments(turn.attachments, vm::markNotesViewed)
                    if (turn.status == "FAILED" || turn.status == "CANCELLED") {
                        Text(if (turn.status == "CANCELLED") "本次等待已取消，讲解原文保留" else turn.error?.message ?: "星芽暂未回应，讲解原文保留", color = MaterialTheme.colorScheme.error)
                        if (turn.phase == session.phase && turn.round == session.round) TextButton(onClick = { vm.restore(turn) }, enabled = !state.busy && teachbackCanSend(session)) { Text("接着修改这段讲解") }
                    }
                    turn.assistant?.let { assistant ->
                        HorizontalDivider()
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            StellarSprite("title_mascots", 1, null, Modifier.size(54.dp))
                            Text("星芽 · 学员", Modifier.padding(start = 8.dp), style = MaterialTheme.typography.titleMedium)
                        }
                        if (assistant.reflection.isNotBlank()) { Text("星芽的复述", style = MaterialTheme.typography.labelLarge); Text(assistant.reflection) }
                        if (assistant.question.isNotBlank()) { Text("星芽想问", style = MaterialTheme.typography.labelLarge); Text(assistant.question, style = MaterialTheme.typography.bodyLarge) }
                        TeachbackEvidencePanel(assistant.evidence, session, vm::viewEvidence)
                        assistant.review?.let { review ->
                            HorizontalDivider(); StellarHeading("这一轮的教学回看", mascot = 4, compact = true, style = MaterialTheme.typography.titleLarge)
                            TeachbackObservations("讲解中已有的依据", review.explained, session, vm::viewEvidence)
                            TeachbackObservations("还需要补讲", review.needsClarification, session, vm::viewEvidence)
                            TeachbackObservations("新情境中的解释", review.transfer, session, vm::viewEvidence)
                            Text("下一步", style = MaterialTheme.typography.titleMedium); Text(review.nextStep)
                        }
                        assistant.nodeAssessment?.let { assessment ->
                            HorizontalDivider()
                            Text(when (assessment.verdict) { "demonstrated" -> "本节点讲解通过核对"; "needs_clarification" -> "本节点还需补讲"; else -> "本节点证据不足" }, style = MaterialTheme.typography.titleMedium)
                            Text(assessment.reason)
                            assessment.criteria.forEach { criterion ->
                                Text("${when(criterion.kind) { "concept" -> "概念"; "reasoning" -> "原因"; else -> "新情境" }} · ${if(criterion.supported) "已有讲解依据" else "仍需补充"}", style = MaterialTheme.typography.labelLarge)
                                Text(criterion.reason); TeachbackEvidencePanel(criterion.evidence, session, vm::viewEvidence)
                            }
                        }
                    }
                } }
            } }
            if (session.status == "RUNNING") {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    StellarSprite("title_mascots", 1, null, Modifier.size(56.dp))
                    Text("星芽正在理解你的讲解…", Modifier.weight(1f), color = MaterialTheme.colorScheme.primary)
                }
                OutlinedButton(onClick = vm::cancel) { Text("取消本次等待") }
            } else if (teachbackCanSend(session)) {
                Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(when (session.phase) { "clarify" -> "把疑点讲得更清楚"; "transfer" -> "先检查星芽的复述，再教新情境"; else -> "用自己的话，讲给星芽听" }, style = MaterialTheme.typography.titleLarge)
                    OutlinedTextField(state.draft.text, vm::edit, modifier = Modifier.fillMaxWidth(), enabled = enabled && !state.busy, minLines = 5, maxLines = 12, label = { Text(when (session.phase) { "clarify" -> "回应星芽的问题，补上原因或例子"; "transfer" -> "指出复述中的问题，解释新情境"; else -> "是什么、为什么，以及一个例子" }) })
                    TeachbackAttachmentPanel(vm, enabled)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(state.draft.usedNotes, vm::setUsedNotes, enabled = !state.busy && !state.draft.notesViewed)
                        Text("这段讲解参考了讲义或文件", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
                    }
                    StellarActionButton(if (session.phase == "explain") "讲给星芽" else "把这段讲清楚", vm::send, Modifier.fillMaxWidth(), enabled && vm.canSendDraft())
                } }
            } else if (session.phase == "review") {
                Text("回看讲解与疑点，再决定下一步。", style = MaterialTheme.typography.bodyLarge)
                if (teachbackCanRepeat(session)) StellarActionButton("重新教一轮", vm::repeat, Modifier.fillMaxWidth(), enabled && !state.busy)
                else if (session.round >= session.maxRounds) Text("这份档案已记录 ${session.maxRounds} 轮，可以新建档案继续。", style = MaterialTheme.typography.bodySmall)
            }
            if (session.status != "RUNNING") TextButton(onClick = vm::start, enabled = enabled && !state.busy) { Text("新建教学档案") }
        }
    }
    if (showNotes && session != null) AlertDialog(onDismissRequest = { showNotes = false }, title = { Text("本次教学讲义") }, text = {
        Column(Modifier.heightIn(max = 480.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            session.source.objectives.forEach { Text(it, style = MaterialTheme.typography.titleSmall) }
            Text(session.source.lesson)
            val uri = LocalUriHandler.current
            session.source.sources.forEach { source ->
                Text(source.title, style = MaterialTheme.typography.titleSmall); Text(source.snippet)
                val link = planetSourceLink(source.url)
                if (link != null) TextButton(onClick = { runCatching { uri.openUri(link) } }) { Text("查看原文") }
            }
        }
    }, confirmButton = { TextButton(onClick = { showNotes = false }) { Text("继续讲解") } })
}

@Composable private fun TeachbackEvidencePanel(evidence: List<TeachbackEvidence>, session: TeachbackSession, onView: (List<TeachbackEvidence>) -> Unit) {
    if (evidence.isEmpty()) return
    var expanded by remember(evidence, session.round, session.phase) { mutableStateOf(false) }
    TextButton(onClick = { if (!expanded) onView(evidence); expanded = !expanded }) { Text(if (expanded) "收起对应片段" else "查看对应片段") }
    if (expanded) evidence.forEach { item ->
        val label = when (item.kind) { "student" -> "我的讲解"; "lesson" -> "本次讲义"; "node" -> session.source.node?.name ?: "本次知识点"; "attachment" -> session.turns.flatMap { it.attachments }.firstOrNull { file -> file.spans.any { it.id == item.id } }?.let { file -> file.name + (file.spans.find { it.id == item.id }?.page?.let { " · 第 $it 页" } ?: "") } ?: "本次文件片段"; else -> session.source.sources.find { it.id == item.id }?.title ?: "参考来源" }
        Text(label, style = MaterialTheme.typography.labelLarge); Text(item.quote, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable private fun TeachbackObservations(title: String, observations: List<TeachbackObservation>, session: TeachbackSession, onView: (List<TeachbackEvidence>) -> Unit) {
    Text(title, style = MaterialTheme.typography.titleMedium)
    if (observations.isEmpty()) Text("本轮暂未形成对应记录", style = MaterialTheme.typography.bodyMedium)
    observations.forEach { item -> Text(item.text); TeachbackEvidencePanel(item.evidence, session, onView) }
}
