package com.keling.app.planet

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.keling.app.ui.components.*
import com.keling.app.ui.screens.ai.ModelAccessPanel
import com.keling.app.teachback.TeachbackPanel
import com.keling.app.teachback.TeachbackNodePanel
import com.keling.app.learning.*

private enum class PlanetPhase(val label: String, val mascot: Int) { LEARN("学习导航", 1), PRACTICE("探索练习", 4), TEACH("教星芽", 1) }

@Composable fun PlanetScreen(vm: PlanetViewModel, guest: Boolean, learning: LearningViewModel, onNavigate: (String) -> Unit) {
    val state by vm.state.collectAsStateWithLifecycle()
    val learningState by learning.state.collectAsStateWithLifecycle()
    var teachingNodeId by remember(vm) { mutableStateOf<String?>(null) }
    LaunchedEffect(state.planets.map { it.courseId }) { learning.watchCourses(state.planets.map { it.courseId }) }
    LaunchedEffect(state.current?.courseId) { state.current?.courseId?.let { learning.refreshMastery(it) }; teachingNodeId = null }
    val access by vm.access.state.collectAsStateWithLifecycle()
    var story by remember(vm) { mutableStateOf(!vm.prologueSeen) }
    var subject by remember(vm) { mutableStateOf("") }
    var level by remember(vm) { mutableStateOf("") }
    var goal by remember(vm) { mutableStateOf("") }
    var contextMode by remember(vm) { mutableStateOf("auto") }
    var questionCount by remember(vm) { mutableStateOf(12) }
    var generateArtwork by remember(vm) { mutableStateOf(true) }
    var providerId by remember(vm) { mutableStateOf("") }
    var model by remember(vm) { mutableStateOf("") }
    var ownModel by remember(vm) { mutableStateOf(false) }
    var configure by remember(vm) { mutableStateOf(false) }
    var regionId by remember(vm) { mutableStateOf<String?>(null) }
    var phase by remember(vm) { mutableStateOf(PlanetPhase.LEARN) }
    var tutorQuestionId by remember(vm) { mutableStateOf<String?>(null) }
    val answerStateHolder = rememberSaveableStateHolder()
    val planetListState = rememberLazyListState()
    var reflection by remember(vm) { mutableStateOf("") }
    LaunchedEffect(state.formRestore?.revision) { state.formRestore?.attempt?.let {
        subject = it.subject; level = it.level; goal = it.goal; contextMode = it.contextMode; questionCount = it.questionCount; generateArtwork = it.generateArtwork
        ownModel = false; story = false; planetListState.scrollToItem(0)
    } }
    LaunchedEffect(state.loading) { if (!state.loading && state.planets.isNotEmpty()) story = false }
    LaunchedEffect(state.providers) { if (state.providers.none { it.id == providerId }) { providerId = state.providers.firstOrNull()?.id.orEmpty(); model = state.providers.firstOrNull()?.chatModels?.firstOrNull().orEmpty() } }
    LaunchedEffect(state.current?.id) { regionId = state.current?.draft?.regions?.firstOrNull()?.id; reflection = ""; phase = PlanetPhase.LEARN; tutorQuestionId = null }
    LaunchedEffect(phase, regionId, state.current?.id) { planetListState.scrollToItem(0) }
    BackHandler(enabled = state.current != null || state.generated != null) { if (!state.busy) vm.overview() }
    StellarTheme { Surface(Modifier.fillMaxSize()) { Column(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            StellarArt("title_logo", "课灵", Modifier.width(108.dp).height(48.dp))
            Spacer(Modifier.weight(1f))
            TextButton(onClick = { vm.overview(); story = false }, enabled = !state.busy) { Text("培育温室") }

            TextButton(onClick = vm::refresh, enabled = !state.busy) { Text("刷新") }
        }
        if ((state.loading || state.busy) && state.generationKind == null) LinearProgressIndicator(Modifier.fillMaxWidth())
        if (state.generationKind != null && (state.busy || state.error != null)) PlanetWorkPanel(state.generationKind!!, state.generationProgress, state.busy, vm::cancelGeneration)
        LazyColumn(Modifier.weight(1f).padding(horizontal = 16.dp), state = planetListState, contentPadding = PaddingValues(vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            state.error?.let { item {
                if (state.generationKind == "planet" && state.generationFailure != null && state.generationAttempt != null)
                    PlanetRecoveryPanel(state, vm::editRecovery, { vm.retryGeneration(ownModel, providerId, model) }, vm::recordFailedGeneration) { ownModel = true; configure = true }
                else if (state.generationFailure != null) GenerationFailureCard(state.generationFailure!!, generation = state.generationKind != null)
                else Text(it, color = MaterialTheme.colorScheme.error)
            } }
            state.generationWarnings.forEach { failure -> item { GenerationFailureCard(failure, warning = true) } }
            state.notice?.let { item { Text(it, color = MaterialTheme.colorScheme.primary) } }
            when {
                state.current != null -> {
                    val planet = state.current!!
                    item { Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        PlanetPhase.entries.forEachIndexed { index, item ->
                            if (index > 0) StellarArrow(Modifier.size(20.dp))
                            StellarLearningTab(item.label, item.mascot, phase == item, !state.busy, Modifier.weight(1f)) { if (item == PlanetPhase.LEARN && (vm.teachback.state.value.context == "${planet.id}:$regionId" || vm.teachback.state.value.context.startsWith("${planet.courseId}:node:"))) vm.teachback.markNotesViewed(); phase = item }
                        }
                    } }
                    item { StudyTimerPanel(learning, planet.courseId, legacyRecovery = learningState.timer?.courseId?.let { id -> state.planets.none { it.courseId == id } } == true) }
                    item { PlanetNotebookPanel(vm, planet, guest) }
                    if (phase == PlanetPhase.LEARN) {
                    item { PlanetHero(planet.draft, !state.busy) { vm.regenerate("artwork", null, it) } }
                    item { CourseMasterySummary(learningState.mastery[planet.courseId], learningState.masteryErrors[planet.courseId]) { learning.refreshMastery(planet.courseId) } }
                    item { CourseGraphPreview(learning, planet.courseId, onTeach = { teachingNodeId = it; phase = PlanetPhase.TEACH }, onEdit = { onNavigate("cloud_graph:${planet.courseId}") }) }
                    item { Text("探索记录 ${planet.progress.completedRegionIds.size} / ${planet.draft.regions.size}", style = MaterialTheme.typography.titleMedium) }
                    item { Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        OutlinedButton(onClick = { onNavigate("ask_course:${planet.courseId}") }, modifier = Modifier.weight(1f)) { Text("问星芽") }
                        OutlinedButton(onClick = { onNavigate("planet_materials:${planet.courseId}") }, modifier = Modifier.weight(1f)) { Text("资料问答") }
                    } }
                    } else if (phase == PlanetPhase.PRACTICE) item { Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        StellarHeading("探索练习", mascot = 4, compact = true, modifier = Modifier.weight(1f), style = MaterialTheme.typography.titleMedium)
                        TextButton(onClick = { if (vm.teachback.state.value.context == "${planet.id}:$regionId" || vm.teachback.state.value.context.startsWith("${planet.courseId}:node:")) vm.teachback.markNotesViewed(); phase = PlanetPhase.LEARN }) { Text("回看学习") }
                    } }
                    item { StellarSelect("探索区域", regionId.orEmpty(), planet.draft.regions.map { it.id to it.title }, !state.busy) { regionId = it; reflection = ""; phase = PlanetPhase.LEARN } }
                    val region = planet.draft.regions.find { it.id == regionId }
                    if (region != null) {
                        val unlocked = region.prerequisiteIds.all { it in planet.progress.completedRegionIds }
                        if (!unlocked && phase != PlanetPhase.TEACH) item { Text("先完成：${region.prerequisiteIds.filterNot { it in planet.progress.completedRegionIds }.mapNotNull { id -> planet.draft.regions.find { it.id == id }?.title }.joinToString("、")}", color = MaterialTheme.colorScheme.secondary) }
                        if (phase == PlanetPhase.LEARN) {
                        item { Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            StellarHeading(region.title, mascot = 1, compact = true, style = MaterialTheme.typography.titleMedium)
                            Text(region.description)
                            region.objectives.forEach { Text(it, style = MaterialTheme.typography.bodyMedium) }
                            Text(region.lesson, style = MaterialTheme.typography.bodyLarge)
                            PlanetSources(planet.draft.research, region.sourceIds)
                        } } }
                        items(region.questions.filter { !it.similarTo.isNullOrBlank() }, key = { "practice-source:${it.id}" }) { question ->
                            Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("相似碎片", style = MaterialTheme.typography.titleMedium)
                                Text(question.prompt)
                                PlanetQuestionMediaPanel(question, planet.draft.research)
                                PlanetSources(question.practiceResearch ?: planet.draft.research, question.sourceIds)
                            } }
                        }
                        item { StellarActionButton("开始本区练习", { phase = PlanetPhase.PRACTICE }, Modifier.fillMaxWidth(), !state.busy && unlocked) }
                        item { OutlinedCard(onClick = { phase = PlanetPhase.TEACH }, enabled = !state.busy) { Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                            StellarSprite("title_mascots", 1, null, Modifier.size(58.dp))
                            Column(Modifier.weight(1f).padding(horizontal = 10.dp)) { Text("换我教星芽", style = MaterialTheme.typography.titleLarge); Text(com.keling.app.ui.components.readableCopy("把所学讲给星芽听，再一起检查新情境中的理解。"), style = MaterialTheme.typography.bodyMedium) }
                            StellarArrow(Modifier.size(32.dp))
                        } } }
                        } else if (phase == PlanetPhase.PRACTICE) {
                        items(region.questions, key = { "${planet.id}:${it.id}" }) { question ->
                            val answer = planet.progress.answers[question.id]
                            val feedback = state.feedback[question.id]
                            answerStateHolder.SaveableStateProvider("${planet.id}:${question.id}") {
                                PlanetQuestionCard(question, answer, feedback, !state.busy && unlocked, planetSimilarButtonLabel(question, region.questions), { vm.similar(question.id) }, { tutorQuestionId = question.id }, { vm.regenerate("question", question.id, it) }, planet.draft.research) { vm.answer(question.id, it) }
                            }
                        }
                        item { Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            StellarHeading("笔记 · 笔记", mascot = 4, compact = true, style = MaterialTheme.typography.titleMedium)
                            Text("错题与星芽对话自动整理到本星球的智能学习笔记。")

                            OutlinedButton(onClick = { vm.schedule(region) }, enabled = !state.busy) { Text("安排下一次探索") }
                            TextButton(onClick = { onNavigate("tasks") }) { Text("查看学习任务") }
                            planet.courseId?.let { courseId ->
                                OutlinedButton(onClick = { onNavigate("cloud_plan:$courseId") }) { Text("星芽帮我安排学习") }
                                TextButton(onClick = { onNavigate("cloud_review:$courseId") }) { Text("复盘本星球学习") }
                            }
                        } } }
                        item { StellarActionButton("换我教星芽", { phase = PlanetPhase.TEACH }, Modifier.fillMaxWidth(), !state.busy) }
                        } else {
                            item {
                                val mastery = learningState.mastery[planet.courseId]
                                CourseMasterySummary(mastery, learningState.masteryErrors[planet.courseId]) { learning.refreshMastery(planet.courseId) }
                                if (mastery != null) {
                                    StellarSelect("本次讲清哪个知识点", teachingNodeId.orEmpty(), mastery.nodes.map { it.id to it.name }, !state.busy) { teachingNodeId = it }
                                    val node = mastery.nodes.find { it.id == teachingNodeId }
                                    if (node != null) TeachbackNodePanel(vm.teachback, planet.courseId, node, planet, region.id, !state.busy) { learning.refreshMastery(planet.courseId) }
                                    else Text("选择一个知识点，开始教星芽", style = MaterialTheme.typography.bodyMedium)
                                    TextButton(onClick = { teachingNodeId = null; vm.teachback.open(planet, region.id) }) { Text("查看原区域教学档案") }
                                    if (node == null && vm.teachback.state.collectAsStateWithLifecycle().value.context == "${planet.id}:${region.id}") TeachbackPanel(vm.teachback, planet, region.id, false)
                                }
                            }
                        }
                    }
                    item { TextButton(onClick = vm::overview, enabled = !state.busy) { Text("返回星图") } }
                }
                state.generated != null -> {
                    val draft = state.generated!!.draft
                    item { StellarHeading("主题内容已生成，请先预览再保存", mascot = 2) }
                    item { PlanetHero(draft, !state.busy) { vm.regenerate("artwork", null, it) } }
                    item { PlanetGraphPreview(draft) }
                    items(draft.regions, key = { it.id }) { region -> Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(region.title, style = MaterialTheme.typography.titleLarge)
                        Text(region.description)
                        Text("${region.questions.size} 道探索题 · 约 ${region.estimatedMinutes} 分钟", style = MaterialTheme.typography.bodySmall)
                        region.questions.forEach { question -> key(question.id) {
                            Text("${if (question.similarTo.isNullOrBlank()) "" else "相似碎片 · "}${planetQuestionLabel(question.kind)}：${question.prompt}", style = MaterialTheme.typography.bodyMedium)
                            PlanetQuestionMediaPanel(question, draft.research)
                            PlanetSources(question.practiceResearch ?: draft.research, question.sourceIds)
                            TextButton(onClick = { tutorQuestionId = question.id }) { Text("问星芽") }
                            OutlinedButton(onClick = { vm.similar(question.id) }, enabled = !state.busy) { Text(planetSimilarButtonLabel(question, region.questions)) }
                            PlanetRegenerationControl("调整这道题", "例如：换成生活情境题，增加辨析深度", !state.busy) { vm.regenerate("question", question.id, it) }
                        } }
                    } } }
                    item { StellarActionButton("确认星球，开始探索", vm::confirm, Modifier.fillMaxWidth(), !state.busy) }
                    item { TextButton(onClick = vm::discardPreview, enabled = !state.busy) { Text("调整目标，重新生成") } }
                }
                else -> {
                    item { StellarHeading("星图 · 课程",mascot=3,modifier=Modifier.fillMaxWidth()) }
                    item { Row(verticalAlignment=Alignment.CenterVertically) { TextButton(onClick={story=true}) { Text("回看启航故事") }; Spacer(Modifier.weight(1f));UsageGuideButton() } }
                    item { com.keling.app.journey.JourneyDailyCard(vm.token) }
                    if (!state.loading) item { Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        StellarSectionTitle(if (state.planets.isEmpty()) "输入第一个探索主题" else "输入新的探索主题", motif = 2)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(listOf("数学", "英语", "历史", "计算机", "经济", "政治", "语文", "物理", "化学", "生物", "地理", "艺术")) { name ->
                                Column(Modifier.width(82.dp).clickable(enabled = !state.busy) { subject = name }.padding(4.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                    SubjectPlanetArt(name, 0, Modifier.size(70.dp), "选择$name")
                                    Text(name, color = if (subject == name) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface)
                                }
                            }
                        }
                        OutlinedTextField(subject, { subject = it.take(80) }, label = { Text("想探索的主题") }, placeholder = { Text("学科、概念或网络流行语") }, singleLine = true, enabled = !state.busy, modifier = Modifier.fillMaxWidth())
                        StellarSelect("探索语境", contextMode, listOf("auto" to "综合辨析", "general" to "通识与原义", "internet_culture" to "网络文化与流行用法"), !state.busy) { contextMode = it }
                        OutlinedTextField(level, { level = it.take(80) }, label = { Text("当前基础（选填）") }, enabled = !state.busy, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(goal, { goal = it.take(300) }, label = { Text("这次想学会什么（选填）") }, enabled = !state.busy, modifier = Modifier.fillMaxWidth())
                        if (state.generationFailure == null && (state.recoveryForm != PlanetRecoveryForm() || state.formRestore != null)) {
                            PlanetRecoveryEditor(subject, state.recoveryForm, !state.busy && !state.reportBusy, vm::editRecovery)
                        }
                        StellarSelect("探索题量", questionCount.toString(), listOf("6" to "6 题 · 轻探索", "12" to "12 题 · 标准航程", "18" to "18 题 · 深入探索"), !state.busy) { questionCount = it.toInt() }
                        Row(verticalAlignment = Alignment.CenterVertically) { Switch(generateArtwork, { generateArtwork = it }, enabled = !state.busy); Text("生成专属星球形象", Modifier.padding(start = 8.dp)) }
                        Row(verticalAlignment = Alignment.CenterVertically) { Switch(ownModel, { ownModel = it }, enabled = !state.busy); Text("使用自己的模型", Modifier.padding(start = 8.dp)) }
                        if (ownModel) {
                            Text(if (access.model.isBlank()) "尚未配置模型" else "${access.providerId} · ${access.model}")
                            OutlinedButton(onClick = { configure = true }, enabled = !state.busy) { Text("配置模型") }
                        } else {
                            state.catalogError?.let { Text(it, style = MaterialTheme.typography.bodySmall) }
                            if (state.providers.isNotEmpty()) {
                                StellarSelect("模型服务", providerId, state.providers.map { it.id to it.name }, !state.busy) { providerId = it; model = state.providers.find { p -> p.id == it }?.chatModels?.firstOrNull().orEmpty() }
                                val models = state.providers.find { it.id == providerId }?.chatModels.orEmpty()
                                if (models.isNotEmpty()) StellarSelect("模型", model, models.map { it to it }, !state.busy) { model = it }
                            }
                        }
                        StellarActionButton(if (state.busy) "请稍候…" else "生成探索星球", { vm.generate(subject, level, goal, ownModel, providerId, model, contextMode, questionCount, generateArtwork) }, Modifier.fillMaxWidth(), !state.busy && !state.reportBusy && subject.isNotBlank())
                        if (!guest) Text("提交后加入星图，后台生成完成自动保存到账号", style = MaterialTheme.typography.bodySmall)
                    } } }
                    if (state.reports.isNotEmpty()) {
                        item { StellarSectionTitle("待探索记录", motif = 4) }
                        items(state.reports, key = { "report:${it.id}" }) { report -> PlanetReportCard(report, !state.busy && !state.reportBusy) { vm.restoreReport(report) } }
                    }
                    if (state.generationFailure == null) state.reportError?.let { item { Text(it, color = MaterialTheme.colorScheme.error) } }
                    items(state.creations.filter{it.status!="SUCCEEDED"},key={"creation:"+it.id}) { PlanetCreationCard(it){vm.retryCreation(it)} }
                    items(state.planets, key = { it.id }) { planet -> Card(onClick = { if (!state.busy) vm.open(planet.id) }) {
                        Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                            GeneratedPlanetArt(planet.draft, Modifier.size(80.dp), null)
                            Column(Modifier.weight(1f).padding(start = 12.dp)) { Text(planet.draft.title, style = MaterialTheme.typography.titleLarge); CourseMasterySummary(learningState.mastery[planet.courseId], learningState.masteryErrors[planet.courseId]) { learning.refreshMastery(planet.courseId) } }
                            StellarArrow(Modifier.size(36.dp))
                        }
                    } }
                    item { Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        TextButton(onClick = { story = true }) { Text("回看序章") }
                        TextButton(onClick = { onNavigate("legacy_expedition") }) { Text("二叉树示例") }
                        TextButton(onClick = { onNavigate("greenhouse") }) { Text("课程资料") }
                    } }
                }
            }
        }
    } } }
    if (story && !state.loading && state.current == null && state.generated == null) com.keling.app.journey.StoryDialog { story=false;vm.prologueSeen=true }
    tutorQuestionId?.let { questionId ->
        val draft = state.current?.draft ?: state.generated?.draft
        val question = draft?.regions?.flatMap { it.questions }?.find { it.id == questionId }
        if (question != null) PlanetTutorDialog(question, vm.tutor, vm.access, onConfigure = { configure = true }, onClose = { vm.tutor.cancel(questionId); tutorQuestionId = null })
    }
    if (configure) ModelAccessPanel(sharedSession = vm.access, onClose = { configure = false })
}

@Composable private fun PlanetHero(draft: PlanetDraft, enabled: Boolean, onRedraw: (String) -> Unit) {
    Card { Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        GeneratedPlanetArt(draft, Modifier.fillMaxWidth().height(190.dp))
        PlanetRegenerationControl("重绘星球形象", "例如：青绿色星环，加入象征主题的建筑", enabled, onRedraw)
        Text(draft.title, style = MaterialTheme.typography.headlineMedium)
        Text(draft.story)
        PlanetMeaningCard(draft.meaningAnalysis)
        draft.research?.intent?.takeIf { it.isNotBlank() }?.let { Text(it, style = MaterialTheme.typography.bodyMedium) }
        PlanetSources(draft.research)
        Text("AI 生成内容，待核对", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
    } }
}
