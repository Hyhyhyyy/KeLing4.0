package com.keling.app.learning

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.keling.app.graph.*
import com.keling.app.ui.components.StellarHeading
import com.keling.app.ui.components.StellarEmptyState

/** Saved planets display the editable course document, never their old generation snapshot. */
@Composable fun CourseGraphPreview(vm: LearningViewModel, courseId: String, onTeach: (String) -> Unit, onEdit: () -> Unit) {
    val state by vm.state.collectAsStateWithLifecycle()
    val api = remember(vm.token) { GraphApi(vm.token) }
    var document by remember(courseId) { mutableStateOf<GraphDocument?>(null) }
    var error by remember(courseId) { mutableStateOf<String?>(null) }
    var ready by remember(courseId) { mutableStateOf(false) }
    var selected by remember(courseId) { mutableStateOf<String?>(null) }
    var reload by remember(courseId) { mutableIntStateOf(0) }
    val mastery = state.mastery[courseId]
    LaunchedEffect(courseId, reload, mastery?.nodes?.map { it.id to it.fingerprint }) {
        error = null
        try { document = api.load(courseId) }
        catch (e: kotlinx.coroutines.CancellationException) { throw e }
        catch (_: Exception) { error = "当前知识星图暂未读取，请重试" }
    }
    Card { Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        StellarHeading("知识星图", mascot = 3, compact = true, style = MaterialTheme.typography.titleMedium)
        if (document == null && error == null) LinearProgressIndicator(Modifier.fillMaxWidth())
        document?.let { current ->
            if (current.nodes.isEmpty()) StellarEmptyState("还没有知识点，编辑星图即可添加", mascot = 3)
            else {
                if (!ready && error == null) LinearProgressIndicator(Modifier.fillMaxWidth())
                key(courseId, reload) {
                    SharedGraphCanvas(courseId, projectGraphMastery(current, mastery.takeIf { state.masteryErrors[courseId] == null }), reload, Modifier.fillMaxWidth().height(380.dp),
                        onSelect = { selected = it }, onDirty = {}, onError = { error = it }, onSave = { throw IllegalStateException("请在编辑星图中保存布局") }, readOnly = true,
                        onReady = { ready = true }, masteryMode = "teachback", onTeach = onTeach)
                }
                current.nodes.find { it.id == selected }?.let { node -> Text(node.name, style = MaterialTheme.typography.titleMedium); Text(node.description) }
            }
        }
        error?.let { Text(it, color = MaterialTheme.colorScheme.error); TextButton(onClick = { ready = false; reload++; vm.refreshMastery(courseId) }) { Text("重新载入星图") } }
        OutlinedButton(onClick = onEdit) { Text("编辑星图") }
    } }
}
