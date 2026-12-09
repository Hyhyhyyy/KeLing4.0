package com.keling.app.planet

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keling.app.network.*
import com.keling.app.ui.screens.ai.ModelAccessSession
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import java.util.UUID

data class PlanetUiState(val creations: List<PlanetCreation> = emptyList(), val planets: List<PlanetRecord> = emptyList(), val providers: List<PlanetProvider> = emptyList(), val current: PlanetRecord? = null, val generated: GeneratedPlanet? = null, val busy: Boolean = false, val loading: Boolean = true, val error: String? = null, val notice: String? = null, val feedback: Map<String, PlanetFeedback> = emptyMap(), val catalogError: String? = null, val generationKind: String? = null, val generationProgress: PlanetWorkProgress? = null, val generationFailure: GenerationFailure? = null, val generationWarnings: List<GenerationFailure> = emptyList(),
    val generationAttempt: PlanetGenerationAttempt? = null, val recoveryForm: PlanetRecoveryForm = PlanetRecoveryForm(),
    val reports: List<PlanetGenerationReport> = emptyList(), val reportBusy: Boolean = false, val reportError: String? = null,
    val recordedReport: PlanetGenerationReport? = null, val formRestore: PlanetFormRestore? = null)
class PlanetViewModel(val token: String, private val api: PlanetApi = PlanetApi(token)) : ViewModel() {
    var prologueSeen = false
    private val mutable = MutableStateFlow(PlanetUiState()); val state = mutable.asStateFlow()
    private val guestWorkspace = GuestWorkspaces.find(token)
    val access = guestWorkspace?.modelAccess ?: ModelAccessSession()
    private var closed = false
    private var job: Job? = null
    private var actionVersion = 0L
    val tutor = PlanetTutorController(api, access, { mutable.value.current?.draft ?: mutable.value.generated?.draft }, viewModelScope)
    val teachback = com.keling.app.teachback.TeachbackViewModel(com.keling.app.teachback.TeachbackApi(token), viewModelScope)
    private var draftRequestId = UUID.randomUUID().toString()
    private val answerReceipts = mutableMapOf<String, String>()
    private val regenerationReceipts = mutableMapOf<String, String>()
    private val reportReceipts = mutableMapOf<PlanetGenerationReportInput, String>()
    private var reportJob: Job? = null
    private var restoreRevision = 0L
    private val creationRequests=mutableMapOf<String,String>()
    private var creationRetryId:String?=null
    private var replacedCreationId:String?=null
    init { refresh(); viewModelScope.launch { while(isActive){ delay(2500); try { pollCreations() } catch(e:CancellationException){throw e}catch(_:Exception){} } } }
    private suspend fun pollCreations(){
        val creations=if(guestWorkspace==null) api.creations() else mutable.value.creations.map { if(it.status=="RUNNING") api.creation(it.id,it.jobToken).copy(jobToken=it.jobToken) else it }
        val resolved=creations.map { item ->
            if(item.status=="SUCCEEDED" && item.planet==null && item.draft!=null && item.draftToken!=null && guestWorkspace!=null){
                item.copy(planet=api.confirm(GeneratedPlanet(item.draft,item.draftToken),"creation-${item.id}"))
            } else item
        }
        update{it.copy(creations=resolved)}
        if(resolved.any{it.status=="SUCCEEDED" && it.planet?.id !in mutable.value.planets.map{p->p.id}}){val planets=api.list().planets;update{it.copy(planets=planets)}}
    }
    fun retryCreation(item:PlanetCreation){
        replacedCreationId=item.id
        creationRetryId=if(guestWorkspace==null)item.id else null
        val input=item.input ?: GeneratePlanetInput(item.subject)
        update{it.copy(recoveryForm=PlanetRecoveryForm.from(input.recovery))}
        generate(input.subject,input.level,input.goal,access.state.value.apiKey.isNotBlank() && access.state.value.providerId==input.providerId,input.providerId.orEmpty(),input.model.orEmpty(),input.contextMode,input.questionCount,input.generateArtwork)
    }

    private fun update(block: (PlanetUiState) -> PlanetUiState) { if (!closed) mutable.update(block) }
    private fun action(generationKind: String? = null, block: suspend () -> Unit) {
        if (closed || mutable.value.busy || mutable.value.reportBusy) return
        val version = ++actionVersion
        update { it.copy(busy = true, error = null, notice = null, generationKind = generationKind, generationProgress = null, generationFailure = null, generationWarnings = if (generationKind != null) emptyList() else it.generationWarnings) }
        job = viewModelScope.launch {
            try { block() } catch (e: TimeoutCancellationException) { reportError(e, generationKind) }
            catch (e: CancellationException) { throw e }
            catch (e: Exception) { reportError(e, generationKind) }
            finally { if (version == actionVersion) update { it.copy(busy = false, loading = false) } }
        }
    }
    private fun reportError(error: Exception, kind: String?) {
        update { old ->
            val failure = if (kind != null) planetGenerationFailure(error, old.generationProgress) else (error as? ApiException)?.generationFailure
            old.copy(error = failure?.let(::generationFailureText) ?: safeError(error), generationFailure = failure)
        }
    }
    private fun progress(version: Long, next: PlanetWorkProgress) {
        if (version == actionVersion) update { before ->
            if (before.busy && before.generationKind == next.kind) before.copy(generationProgress = latestPlanetWorkProgress(before.generationProgress, next)) else before
        }
    }
    private fun safeError(e: Exception): String = when {
        e is ApiException && e.code in setOf("INSUFFICIENT_RESEARCH", "RESEARCH_INSUFFICIENT", "RESEARCH_UNAVAILABLE", "TOPIC_AMBIGUOUS", "INSUFFICIENT_SOURCES", "TOPIC_RESEARCH_REQUIRED", "ARTWORK_FAILED", "INVALID_PLANET", "DRAFT_EXPIRED", "REGENERATION_LIMIT", "CONTENT_REVIEW_FAILED", "CONTENT_REVIEW_UNAVAILABLE") -> e.message ?: "资料不足，请补充语境或缩小主题"
        e is ApiException && e.statusCode == 503 -> "生成服务暂不可用，请稍后重试或检查模型配置"
        e is ApiException && e.statusCode in listOf(401, 403) -> "账号或模型权限未通过，请检查登录与模型配置"
        e is ApiException && e.statusCode == 422 -> "模型返回的星球不完整，请重新生成"
        e is ApiException && e.statusCode == 409 -> "资料或请求已变化，请刷新后重试"
        e is ApiException && e.statusCode == 429 -> "模型请求受限，请稍后重试"
        e is IllegalArgumentException -> e.message ?: "请检查输入"
        else -> "请求未完成，输入仍保留，请检查网络后重试"
    }
    fun refresh() = action {
        pollCreations()
        val planets = api.list(); update { before -> before.copy(planets = planets.planets, current = before.current?.let { p -> planets.planets.find { it.id == p.id } }) }
        try { val catalog = api.catalog(); update { it.copy(providers = catalog.providers, catalogError = null) } }
        catch (e: CancellationException) { throw e } catch (_: Exception) { update { it.copy(catalogError = "暂时无法读取模型目录，可配置自己的模型") } }
        try { val reports = api.generationReports(); update { it.copy(reports = reports, reportError = null) } }
        catch (e: CancellationException) { throw e } catch (_: Exception) { update { it.copy(reportError = "待探索记录暂未读取，可刷新重试") } }
    }
    fun generate(subject: String, level: String, goal: String, ownModel: Boolean, providerId: String, model: String, contextMode: String = "auto", questionCount: Int = 12, generateArtwork: Boolean = true) {
        val attempt = PlanetGenerationAttempt(subject.trim(), level.trim().ifBlank { "入门" }, goal.trim(), contextMode, questionCount, generateArtwork, ownModel, providerId, model)
        generateAttempt(attempt)
    }
    fun retryGeneration(ownModel: Boolean? = null, providerId: String? = null, model: String? = null) {
        mutable.value.generationAttempt?.let { generateAttempt(it.copy(ownModel = ownModel ?: it.ownModel, providerId = providerId ?: it.providerId, model = model ?: it.model)) }
    }
    private fun generateAttempt(attempt: PlanetGenerationAttempt) {
        val recovery = try { mutable.value.recoveryForm.input() } catch (e: IllegalArgumentException) { update { it.copy(reportError = e.message) }; return }
        action("planet") {
        update { it.copy(generationAttempt = attempt, recordedReport = null, reportError = null) }
        val version = actionVersion
        val accessState = access.state.value
        if (attempt.ownModel && (accessState.apiKey.isBlank() || accessState.model.isBlank())) {
            val failure = generationFailure("NOT_CONFIGURED")
            throw ApiException(400, generationFailureText(failure), failure.code, failure)
        }
        val creationKey=attempt.toString()+recovery.toString()+creationRetryId.orEmpty()
        val requestId=creationRequests.getOrPut(creationKey){UUID.randomUUID().toString()}
        val result = api.create(GeneratePlanetInput(attempt.subject, attempt.level, attempt.goal,
            if (attempt.ownModel) accessState.model else attempt.model.ifBlank { null },
            if (attempt.ownModel) accessState.providerId else attempt.providerId.ifBlank { null },
            if (attempt.ownModel) AccessCredentials(accessState.providerId, accessState.apiKey, accessState.baseUrl.ifBlank { null }) else null, attempt.contextMode, attempt.questionCount, attempt.generateArtwork, recovery), requestId,creationRetryId)
        creationRequests.remove(creationKey)
        creationRetryId=null
        update { it.copy(generated = null, current = null, creations = listOf(result)+it.creations.filterNot{old->old.id==result.id || old.id==replacedCreationId}, notice="星球创建中，可离开页面，后台会继续生成。") }
        replacedCreationId=null
        }
    }
    fun editRecovery(value: PlanetRecoveryForm) {
        if (!mutable.value.busy && !mutable.value.reportBusy) update { it.copy(recoveryForm = value.copy(clarification = value.clarification.take(1200), anchorText = value.anchorText.take(6200)), reportError = null, recordedReport = null) }
    }
    fun restoreReport(report: PlanetGenerationReport) {
        if (mutable.value.busy || mutable.value.reportBusy || report.status != "recorded") return
        val attempt = PlanetGenerationAttempt(report.subject, report.level, report.goal, report.contextMode, report.questionCount)
        update { it.copy(current = null, generated = null, generationKind = null, generationProgress = null, generationFailure = null, error = null, notice = null,
            generationAttempt = attempt, recoveryForm = PlanetRecoveryForm.from(report.recovery), recordedReport = null, reportError = null, formRestore = PlanetFormRestore(++restoreRevision, attempt)) }
    }
    fun recordFailedGeneration() {
        val before = mutable.value
        val attempt = before.generationAttempt ?: return
        val failure = before.generationFailure ?: return
        if (closed || before.busy || before.reportBusy || before.generationKind != "planet") return
        val recovery = try { before.recoveryForm.input() } catch (e: IllegalArgumentException) { update { it.copy(reportError = e.message) }; return }
        val signature = PlanetGenerationReportInput("", attempt.subject, attempt.level, attempt.goal, attempt.contextMode, attempt.questionCount, PlanetReportedFailure.from(failure), recovery)
        val requestId = reportReceipts.getOrPut(signature) { UUID.randomUUID().toString() }
        update { it.copy(reportBusy = true, reportError = null) }
        reportJob = viewModelScope.launch {
            try {
                val report = api.recordGenerationReport(signature.copy(clientRequestId = requestId))
                update { it.copy(recordedReport = report, reports = listOf(report) + it.reports.filterNot { old -> old.id == report.id }) }
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { update { it.copy(reportError = "尚未确认记录成功，输入已保留，请重试") } }
            finally { update { it.copy(reportBusy = false) } }
        }
    }
    fun confirm() { val generated = mutable.value.generated ?: return; action {
        val record = api.confirm(generated, draftRequestId); update { it.copy(generated = null, current = record, planets = it.planets.filterNot { old -> old.id == record.id } + record) }
    } }
    fun open(id: String) = action { val record = api.get(id); update { it.copy(current = record, generated = null, feedback = emptyMap(), generationWarnings = emptyList()) } }
    fun overview() { if (!mutable.value.busy) update { it.copy(current = null, generated = null, feedback = emptyMap(), error = null, notice = null, generationFailure = null, generationWarnings = emptyList()) } }
    fun discardPreview() { if (!mutable.value.busy) update { it.copy(generated = null, generationWarnings = emptyList()) } }
    fun similar(questionId: String) = regenerate("similar", questionId, "围绕这道题的知识点，搜索并生成两道同题型的新练习")
    fun regenerate(kind: String, questionId: String?, instruction: String) = action(kind) {
        val version = actionVersion
        val before = mutable.value
        val draft = before.current?.draft ?: before.generated?.draft ?: throw IllegalArgumentException("请先生成星球")
        val key = "${draft.id}/$kind/$questionId/${instruction.trim()}"
        val requestId = regenerationReceipts.getOrPut(key) { UUID.randomUUID().toString() }
        val result = api.regenerate(before.current, before.generated, kind, questionId, instruction, requestId) { progress(version, it) }
        require(result.generated != null || result.planet != null) { "重新生成结果不完整，原内容已保留" }
        val notice = when (kind) { "artwork" -> "星球形象已更新"; "similar" -> "已找到两道相似碎片"; else -> "探索题已更新" }
        update { previous ->
            val old = previous.copy(generationWarnings = result.warnings)
            if (result.planet != null) old.copy(current = result.planet, planets = old.planets.map { if (it.id == result.planet.id) result.planet else it }, feedback = if (kind == "question") old.feedback - questionId.orEmpty() else old.feedback, notice = notice)
            else old.copy(generated = result.generated, notice = notice)
        }
        regenerationReceipts.remove(key)
        if (result.generated != null) draftRequestId = UUID.randomUUID().toString()
    }
    fun answer(questionId: String, selected: Int) = answer(questionId, PlanetResponse(selectedIndex = selected))
    fun answer(questionId: String, response: PlanetResponse) { val current = mutable.value.current ?: return; action {
        val key = "${current.id}/$questionId/$response"
        val requestId = answerReceipts.getOrPut(key) { UUID.randomUUID().toString() }
        val result = api.answer(current.id, questionId, response, requestId)
        update { it.copy(current = result.planet, planets = it.planets.map { p -> if (p.id == current.id) result.planet else p }, feedback = it.feedback + (questionId to result.feedback)) }
        answerReceipts.remove(key)
    } }
    fun saveJournal(region: PlanetRegion, reflection: String) { val current = mutable.value.current ?: return; action {
        require(reflection.isNotBlank()) { "写下这次的发现" }
        WorkspaceApi().saveNote(token, null, WorkspaceNoteInput("${current.draft.subject} · ${region.title}", "本次发现\n${reflection.trim()}\n\n学习目标\n${region.objectives.joinToString("\n")}\n\nAI 生成内容待核对"))
        update { it.copy(notice = "已写入笔记") }
    } }
    fun schedule(region: PlanetRegion) { val current = mutable.value.current ?: return; action {
        WorkspaceApi().createTask(token, WorkspaceTaskInput("探索：${region.title}", region.description, current.courseId, region.estimatedMinutes))
        update { it.copy(notice = "已加入学习任务") }
    } }
    fun cancelGeneration() { actionVersion++; job?.cancel(); update { it.copy(busy = false, loading = false, generationKind = null, generationProgress = null) } }
    fun shutdown() { closed = true; job?.cancel(); reportJob?.cancel(); reportReceipts.clear(); tutor.close(); teachback.close(); viewModelScope.cancel(); if (guestWorkspace == null) access.close() }
    override fun onCleared() { shutdown() }
}
