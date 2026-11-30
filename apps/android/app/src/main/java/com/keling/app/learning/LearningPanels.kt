package com.keling.app.learning

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.keling.app.ui.components.*
import kotlinx.coroutines.delay

@Composable fun StudyTimerPanel(vm: LearningViewModel, courseId: String?, taskId: String? = null) {
    val state by vm.state.collectAsStateWithLifecycle()
    val timer = state.timer
    val active = timer?.status in setOf("RUNNING", "PAUSED")
    var now by remember { mutableLongStateOf(monotonicMillis()) }
    LaunchedEffect(timer?.id, timer?.status) { now = monotonicMillis(); while(timer?.status == "RUNNING") { delay(1000); now = monotonicMillis() } }
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                StellarSprite("title_mascots", 5, null, Modifier.size(64.dp))
                Column(Modifier.weight(1f).padding(start = 8.dp)) {
                    Text("学习计时器", style = MaterialTheme.typography.titleLarge)
                    if (active) Text(timer!!.courseName, style = MaterialTheme.typography.titleMedium)
                }
            }
            Text(com.keling.app.ui.components.readableCopy("开启计时后记录本次学习时长，结束时保存。线下自学也可使用；时长不代表已经掌握。"), style = MaterialTheme.typography.bodySmall)
            if (active) {
                val timer = requireNotNull(timer)
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    StellarSprite("title_mascots", if (timer.status == "RUNNING") 1 else 5, null, Modifier.size(64.dp))
                    Column(Modifier.weight(1f)) {
                        Text(studyTimerLabel(displayedTimerElapsed(state, now)), style = MaterialTheme.typography.displaySmall)
                        Text(if (timer.status == "PAUSED") "记录已暂停" else "学习中", color = MaterialTheme.colorScheme.primary)
                    }
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { vm.action(if (timer.status == "RUNNING") "pause" else "resume") }, enabled = !state.busy, modifier = Modifier.weight(1f)) { Text(if (timer.status == "RUNNING") "暂停记录" else "继续记录") }
                    Button(onClick = { vm.action("stop") }, enabled = !state.busy, modifier = Modifier.weight(1f)) { Text("结束并保存") }
                }
                if (courseId != null && timer.courseId != courseId) Text(com.keling.app.ui.components.readableCopy("请先保存当前学习，再开始其他课程"), style = MaterialTheme.typography.bodySmall)
            } else {
                StellarActionButton("开启学习计时器", { courseId?.let { vm.start(it, taskId) } }, Modifier.fillMaxWidth(), !state.busy && state.loaded && courseId != null)
                if (courseId == null) Text("先选择一门课程", style = MaterialTheme.typography.bodySmall)
            }
            state.notice?.let { Text(it, color = MaterialTheme.colorScheme.primary) }
            state.error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
            if (state.busy) LinearProgressIndicator(Modifier.fillMaxWidth())
            if (state.error != null || !state.loaded) TextButton(onClick = { vm.refresh() }, enabled = !state.busy) { Text("刷新计时状态") }
        }
    }
}

@Composable fun CourseMasterySummary(value: CourseMastery?, error: String? = null, onRefresh: () -> Unit = {}) {
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        if (error != null) { Text(error, color = MaterialTheme.colorScheme.error); TextButton(onClick = onRefresh) { Text("重试") } }
        else if (value == null) Text("正在读取节点进度", style = MaterialTheme.typography.bodySmall)
        else {
            Text("已点亮 ${value.mastered} / ${value.total} 个知识点", style = MaterialTheme.typography.titleMedium)
            LinearProgressIndicator(progress = { value.ratio.toFloat().coerceIn(0f, 1f) }, modifier = Modifier.fillMaxWidth())
            Text("已通过教重明练习的知识点", style = MaterialTheme.typography.bodySmall)
        }
    }
}
