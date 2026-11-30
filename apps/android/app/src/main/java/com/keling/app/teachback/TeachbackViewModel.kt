package com.keling.app.teachback

import com.keling.app.network.ApiException
import com.keling.app.planet.PlanetRecord
import com.keling.app.learning.LearningNodeContent
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import java.util.UUID

data class TeachbackDraft(val text: String = "", val usedNotes: Boolean = false, val notesViewed: Boolean = false, val notesRevision: Int = 0, val attachments: List<TeachbackDraftAttachment> = emptyList())
data class TeachbackUiState(val context: String = "", val sessions: List<TeachbackSession> = emptyList(), val activeId: String? = null, val drafts: Map<String, TeachbackDraft> = emptyMap(), val busy: Boolean = false, val error: String? = null,
    val attachmentCapabilities: TeachbackAttachmentCapabilities? = null, val capabilitiesLoading: Boolean = false, val attachmentServiceError: String? = null,
    val attachmentLibrary: Map<String, List<TeachbackAttachment>> = emptyMap()) {
    val current get() = sessions.find { it.id == activeId }
    val draft get() = drafts[activeId] ?: TeachbackDraft()
}

/** Independent UI state: never receives a planet writer or answer API. */
class TeachbackViewModel(private val api: TeachbackService, parentScope: CoroutineScope, private val pollMillis: Long = 1500, private val waitMillis: Long = 180_000) {
    private val scope = CoroutineScope(parentScope.coroutineContext + SupervisorJob(parentScope.coroutineContext[Job]))
    private val mutable = MutableStateFlow(TeachbackUiState())
    val state = mutable.asStateFlow()
    private var planet: PlanetRecord? = null
    private var regionId = ""
    private var courseId: String? = null
    private var node: LearningNodeContent? = null
    private var operation: Job? = null
    private var epoch = 0L
    private var closed = false
    private val selected = mutableMapOf<String, String>()
    private val createReceipts = mutableMapOf<String, String>()
    private val pendingTurns = mutableMapOf<String, TeachbackTurnInput>()
    private val sentTurns = mutableMapOf<String, TeachbackTurnInput>()
    private val sentNoteRevisions = mutableMapOf<String, Int>()
    private val attachmentJobs = mutableMapOf<String, Job>()
    private val attachmentGenerations = mutableMapOf<String, Long>()
    private var attachmentEpoch = 0L
    private fun update(block: (TeachbackUiState) -> TeachbackUiState) { if (!closed) mutable.update(block) }

    fun open(planet: PlanetRecord, regionId: String) {
        if (closed) return
        this.planet = planet; this.regionId = regionId; this.courseId = null; this.node = null
        val context = "${planet.id}:$regionId"
        if (mutable.value.context == context) { if (!mutable.value.busy) refresh(); return }
        epoch++; operation?.cancel()
        update { it.copy(context = context, sessions = emptyList(), activeId = null, busy = false, error = null) }
        refresh()
    }
    fun openNode(courseId: String, node: LearningNodeContent, planet: PlanetRecord?, regionId: String?) {
        if (closed) return
        this.courseId = courseId; this.node = node; this.planet = planet; this.regionId = regionId.orEmpty()
        val context = "$courseId:node:${node.id}"
        if (mutable.value.context == context) { if (!mutable.value.busy) refresh(); return }
        epoch++; operation?.cancel()
        update { it.copy(context = context, sessions = emptyList(), activeId = null, busy = false, error = null) }
        refresh()
    }
    private fun launchAction(block: suspend (Long) -> Unit) {
        if (closed || mutable.value.busy) return
        val version = ++epoch
        update { it.copy(busy = true, error = null) }
        operation = scope.launch {
            try { withTimeout(waitMillis) { block(version) } }
            catch (_: TimeoutCancellationException) { if (epoch == version) update { it.copy(error = "等待已暂停，讲解仍保留。刷新可继续查看结果。") } }
            catch (e: CancellationException) { throw e }
            catch (e: Exception) {
                if (epoch == version) {
                    if (e is ApiException && e.statusCode in 400..499) {
                        mutable.value.activeId?.let { pendingTurns.remove(it) }
                        createReceipts.remove(mutable.value.context)
                    }
                    update { it.copy(error = safeError(e)) }
                    if (e is ApiException && e.statusCode == 409) {
                        val id = mutable.value.activeId
                        if (id != null) try { accept(api.get(id), version) } catch (cancel: CancellationException) { throw cancel } catch (_: Exception) { /* Keep the local explanation. */ }
                    }
                }
            } finally { if (epoch == version) update { it.copy(busy = false) } }
        }
    }
    fun refresh() = launchAction { version ->
        loadAttachmentCapabilities()
        val n = node; val c = courseId
        val sessions = if (n != null && c != null) api.listNode(c, n.id) else api.list((planet ?: return@launchAction).id, regionId)
        if (version != epoch) return@launchAction
        val active = mutable.value.activeId?.takeIf { id -> sessions.any { it.id == id } }
            ?: selected[mutable.value.context]?.takeIf { id -> sessions.any { it.id == id } }
            ?: sessions.maxByOrNull { it.updatedAt }?.id
        update { it.copy(sessions = sessions.sortedByDescending { s -> s.updatedAt }, activeId = active) }
        active?.let(::refreshAttachmentLibrary)
        sessions.find { it.id == active }?.let { accept(it, version); awaitReady(it, version) }
    }
    fun start() = launchAction { version ->
        val key = mutable.value.context
        val requestId = createReceipts.getOrPut(key) { UUID.randomUUID().toString() }
        val n = node; val c = courseId
        val result = if (n != null && c != null) api.startNode(c, n, planet, regionId.takeIf { it.isNotBlank() }, requestId) else api.start(planet ?: return@launchAction, regionId, requestId)
        if (version != epoch) return@launchAction
        createReceipts.remove(key); selected[key] = result.id
        update { it.copy(activeId = result.id) }; accept(result, version); awaitReady(result, version)
        loadAttachmentCapabilities(); refreshAttachmentLibrary(result.id)
    }
    fun select(id: String) {
        if (closed || mutable.value.busy || mutable.value.sessions.none { it.id == id }) return
        selected[mutable.value.context] = id; update { it.copy(activeId = id, error = null) }
        launchAction { version -> val result = api.get(id); accept(result, version); refreshAttachmentLibrary(id); awaitReady(result, version) }
    }
    fun edit(text: String) = editDraft { it.copy(text = text.take(TEACHBACK_MAX_TEXT)) }
    fun setUsedNotes(value: Boolean) = editDraft { it.copy(usedNotes = value || it.notesViewed || it.attachments.any { file -> file.spanIds.isNotEmpty() }) }
    fun markNotesViewed() = editDraft { it.copy(usedNotes = true, notesViewed = true, notesRevision = it.notesRevision + 1) }
    fun viewEvidence(evidence: List<TeachbackEvidence>) { if (evidence.any { it.kind in setOf("lesson", "source", "node", "attachment") }) markNotesViewed() }
    private fun editDraft(block: (TeachbackDraft) -> TeachbackDraft) {
        val id = mutable.value.activeId ?: return
        update { it.copy(drafts = it.drafts + (id to block(it.drafts[id] ?: TeachbackDraft()))) }
    }
    fun loadAttachmentCapabilities(force: Boolean = false) {
        if (closed || mutable.value.capabilitiesLoading || (!force && mutable.value.attachmentCapabilities != null)) return
        update { it.copy(capabilitiesLoading = true, attachmentServiceError = null) }
        scope.launch {
            try { val value = api.attachmentCapabilities().safe(); update { it.copy(attachmentCapabilities = value) } }
            catch (e: CancellationException) { throw e }
            catch (_: Exception) { update { it.copy(attachmentServiceError = "附件服务暂未读取，可刷新后再选文件") } }
            finally { update { it.copy(capabilitiesLoading = false) } }
        }
    }
    private fun refreshAttachmentLibrary(sessionId: String) {
        val key = "library:$sessionId"
        if (closed || attachmentJobs[key]?.isActive == true) return
        attachmentJobs[key] = scope.launch {
            try {
                val files = api.attachments(sessionId).filter { it.sessionId == sessionId }.takeLast(30)
                update { it.copy(attachmentLibrary = it.attachmentLibrary + (sessionId to files)) }
            } catch (e: CancellationException) { throw e } catch (_: Exception) { /* Current local selections remain available. */ }
            finally { attachmentJobs.remove(key) }
        }
    }
    fun attachmentReadError(message: String = "文件读取失败，讲解和已选附件仍保留，请重新选择") {
        update { it.copy(error = message.take(240)) }
    }
    fun beginAttachmentRead(sessionId: String): String? {
        val state = mutable.value
        if (closed || state.current?.id != sessionId || state.busy || !teachbackCanSend(state.current!!) || state.draft.attachments.size >= (state.attachmentCapabilities?.maxAttachments ?: 0)) return null
        val file = TeachbackDraftAttachment(UUID.randomUUID().toString(), "正在读取文件", loading = true)
        editDraft { it.copy(attachments = it.attachments + file) }
        return file.localId
    }
    fun finishAttachmentRead(sessionId: String, localId: String, input: TeachbackAttachmentInput?, error: String? = null) {
        if (closed || mutable.value.drafts[sessionId]?.attachments?.none { it.localId == localId } != false) return
        if (input == null) { updateAttachment(sessionId, localId) { it.copy(loading = false, error = error ?: "文件读取失败，请移除后重新选择") }; return }
        updateAttachment(sessionId, localId) { it.copy(name = input.name, input = input) }
        runAttachment(sessionId, localId) { updateRecord -> observeAttachment(sessionId, api.addAttachment(sessionId, input), updateRecord) }
    }
    fun addAttachment(input: TeachbackAttachmentInput) {
        val state = mutable.value; val session = state.current ?: return
        val limits = state.attachmentCapabilities?.safe() ?: return
        if (closed || state.busy || !teachbackCanSend(session) || input.format !in limits.formats) return
        if (state.draft.attachments.size >= limits.maxAttachments) { attachmentReadError("每次讲解最多选择 ${limits.maxAttachments} 份附件"); return }
        val file = TeachbackDraftAttachment(UUID.randomUUID().toString(), input.name, input)
        editDraft { it.copy(attachments = it.attachments + file) }
        runAttachment(session.id, file.localId) { updateRecord ->
            val result = api.addAttachment(session.id, input); observeAttachment(session.id, result, updateRecord)
        }
    }
    fun addExistingAttachment(attachmentId: String) {
        val state = mutable.value; val session = state.current ?: return
        val item = state.attachmentLibrary[session.id]?.find { it.id == attachmentId && it.status == "READY" } ?: return
        if (closed || state.busy || !teachbackCanSend(session) || state.draft.attachments.size >= (state.attachmentCapabilities?.maxAttachments ?: TEACHBACK_ATTACHMENT_MAX_COUNT) || state.draft.attachments.any { it.attachment?.id == item.id }) return
        val file = TeachbackDraftAttachment(UUID.randomUUID().toString(), item.name, attachment = item)
        editDraft { it.copy(attachments = it.attachments + file) }
    }
    private fun updateAttachment(sessionId: String, localId: String, block: (TeachbackDraftAttachment) -> TeachbackDraftAttachment) = update { state ->
        val draft = state.drafts[sessionId] ?: return@update state
        state.copy(drafts = state.drafts + (sessionId to draft.copy(attachments = draft.attachments.map { if (it.localId == localId) block(it) else it })))
    }
    private fun runAttachment(sessionId: String, localId: String, block: suspend ((TeachbackAttachment) -> Unit) -> Unit) {
        if (closed) return
        val key = "$sessionId:$localId"; val generation = ++attachmentEpoch
        attachmentJobs[key]?.cancel(); attachmentGenerations[key] = generation
        updateAttachment(sessionId, localId) { it.copy(loading = true, error = null) }
        attachmentJobs[key] = scope.launch {
            try {
                withTimeout(150_000) { block { item ->
                    require(item.sessionId == sessionId) { "附件所属档案不一致" }
                    if (attachmentGenerations[key] == generation) updateAttachment(sessionId, localId) { it.copy(attachment = item, error = null) }
                } }
            } catch (_: TimeoutCancellationException) {
                if (attachmentGenerations[key] == generation) updateAttachment(sessionId, localId) { it.copy(error = "等待解析已暂停，可刷新查看结果，原文件与讲解保留") }
            } catch (e: CancellationException) { throw e }
            catch (e: Exception) { if (attachmentGenerations[key] == generation) updateAttachment(sessionId, localId) { it.copy(error = (e as? ApiException)?.code?.let(teachbackAttachmentErrorMessages::get) ?: "附件尚未完成，可重试，原文件与讲解保留") } }
            finally {
                if (attachmentGenerations[key] == generation) {
                    updateAttachment(sessionId, localId) { it.copy(loading = false) }
                    attachmentJobs.remove(key); attachmentGenerations.remove(key)
                    refreshAttachmentLibrary(sessionId)
                }
            }
        }
    }
    private suspend fun observeAttachment(sessionId: String, initial: TeachbackAttachment, updateRecord: (TeachbackAttachment) -> Unit) {
        var item = initial; updateRecord(item)
        while (item.status == "PARSING") { delay(pollMillis); item = api.attachment(sessionId, item.id); updateRecord(item) }
    }
    private fun retrieveAttachment(sessionId: String, localId: String, attachmentId: String) = runAttachment(sessionId, localId) { updateRecord ->
        observeAttachment(sessionId, api.attachment(sessionId, attachmentId), updateRecord)
    }
    fun retryAttachment(localId: String) {
        val session = mutable.value.current ?: return
        val file = mutable.value.draft.attachments.find { it.localId == localId } ?: return
        if (mutable.value.busy || file.loading || !teachbackCanSend(session)) return
        if (file.attachment?.status in setOf("READY", "PARSING")) { retrieveAttachment(session.id, localId, file.attachment!!.id); return }
        val original = file.input ?: run { attachmentReadError("请移除这份未完成的附件后重新选择原文件"); return }
        // Unknown transport outcomes reuse the original receipt; a known terminal parse failure starts a fresh attempt.
        val input = if (file.attachment?.status in setOf("FAILED", "CANCELLED")) original.copy(clientRequestId = UUID.randomUUID().toString()) else original
        updateAttachment(session.id, localId) { it.copy(input = input, attachment = null, spanIds = emptyList()) }
        runAttachment(session.id, localId) { updateRecord -> observeAttachment(session.id, api.addAttachment(session.id, input), updateRecord) }
    }
    fun removeAttachment(localId: String) {
        val id = mutable.value.activeId ?: return
        if (mutable.value.busy) return
        val key = "$id:$localId"; attachmentGenerations.remove(key); attachmentJobs.remove(key)?.cancel()
        editDraft { it.copy(attachments = it.attachments.filterNot { file -> file.localId == localId }) }
    }
    fun cancelAttachment(localId: String) {
        val session = mutable.value.current ?: return
        val file = mutable.value.draft.attachments.find { it.localId == localId } ?: return
        if (mutable.value.busy || file.attachment?.status != "PARSING") return
        runAttachment(session.id, localId) { updateRecord -> updateRecord(api.cancelAttachment(session.id, file.attachment.id)) }
    }
    fun selectAttachmentSpan(localId: String, spanId: String, checked: Boolean) {
        val state = mutable.value; val file = state.draft.attachments.find { it.localId == localId } ?: return
        val item = file.attachment ?: return
        if (state.busy || file.loading || item.status != "READY" || item.spans.none { it.id == spanId && item.spanText(it) != null }) return
        val chosen = if (checked) (file.spanIds + spanId).distinct() else file.spanIds - spanId
        val replacement = file.copy(spanIds = item.spans.filter { it.id in chosen }.map { it.id })
        val files = state.draft.attachments.map { if (it.localId == localId) replacement else it }
        val limit = state.attachmentCapabilities?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS
        if (teachbackSelectedChars(files) > limit) { attachmentReadError("本次讲解的附件选段合计最多 $limit 字元，请减少选择"); return }
        editDraft { it.copy(attachments = files, usedNotes = it.usedNotes || files.any { f -> f.spanIds.isNotEmpty() }) }
        update { it.copy(error = null) }
    }
    fun restore(turn: TeachbackTurn) {
        val session = mutable.value.current ?: return
        if (mutable.value.busy || !teachbackCanSend(session) || turn.phase != session.phase || turn.round != session.round) return
        val restored = turn.attachments.take(TEACHBACK_ATTACHMENT_MAX_COUNT).map { snapshot ->
            TeachbackDraftAttachment(UUID.randomUUID().toString(), snapshot.name, spanIds = snapshot.spans.map { it.id })
        }
        editDraft { it.copy(text = turn.studentText, usedNotes = it.notesViewed || turn.usedNotes || restored.isNotEmpty(), attachments = restored) }
        restored.zip(turn.attachments).forEach { (file, snapshot) -> retrieveAttachment(session.id, file.localId, snapshot.attachmentId) }
    }
    fun canSendDraft(): Boolean {
        val state = mutable.value
        return !state.busy && state.current?.let(::teachbackCanSend) == true && state.draft.text.isNotBlank() &&
            state.draft.attachments.size <= (state.attachmentCapabilities?.maxAttachments ?: TEACHBACK_ATTACHMENT_MAX_COUNT) &&
            teachbackAttachmentSelections(state.draft.attachments, state.attachmentCapabilities?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS) != null
    }
    fun send() {
        val session = mutable.value.current ?: return
        val draft = mutable.value.draft
        if (!canSendDraft()) return
        val attachments = teachbackAttachmentSelections(draft.attachments, mutable.value.attachmentCapabilities?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS) ?: return
        launchAction { version ->
            // An unanswered transport request is retried with its original receipt before any new input.
            val input = pendingTurns[session.id] ?: TeachbackTurnInput(UUID.randomUUID().toString(), session.version, draft.text, draft.usedNotes || attachments.isNotEmpty(), attachments)
            if (!pendingTurns.containsKey(session.id)) sentNoteRevisions[session.id] = draft.notesRevision
            pendingTurns[session.id] = input; sentTurns[session.id] = input
            val result = api.send(session.id, input); accept(result, version); awaitReady(result, version)
        }
    }
    fun cancel() {
        val session = mutable.value.current ?: return
        if (session.status != "RUNNING") return
        epoch++; operation?.cancel(); update { it.copy(busy = false) }
        launchAction { version -> accept(api.cancel(session.id, TeachbackActionInput(UUID.randomUUID().toString(), session.version)), version) }
    }
    fun repeat() {
        val session = mutable.value.current ?: return
        if (!teachbackCanRepeat(session)) return
        launchAction { version ->
            val result = api.repeat(session.id, TeachbackActionInput(UUID.randomUUID().toString(), session.version))
            accept(result, version)
            if (version == epoch) update { it.copy(drafts = it.drafts + (session.id to TeachbackDraft())) }
        }
    }
    private fun accept(session: TeachbackSession, version: Long) {
        if (version != epoch || closed) return
        val before = mutable.value.sessions.find { it.id == session.id }
        if (before != null && before.version > session.version) return
        val receipt = sentTurns[session.id]
        val sent = session.turns.find { it.requestId == receipt?.clientRequestId }
        if (sent != null) pendingTurns.remove(session.id)
        update { old ->
            val input = old.drafts[session.id] ?: TeachbackDraft()
            val viewedAfterSend = input.notesRevision > (sentNoteRevisions[session.id] ?: input.notesRevision)
            val sameAttachments = teachbackAttachmentSelections(input.attachments) == receipt?.attachments
            val next = if (sent?.status == "SUCCEEDED" && input.text == receipt?.text && sameAttachments) TeachbackDraft(usedNotes = viewedAfterSend, notesViewed = viewedAfterSend, notesRevision = input.notesRevision) else input
            old.copy(sessions = (old.sessions.filterNot { it.id == session.id } + session).sortedByDescending { it.updatedAt }, drafts = old.drafts + (session.id to next))
        }
        if (sent != null && sent.status != "RUNNING") { sentTurns.remove(session.id); sentNoteRevisions.remove(session.id) }
    }
    private suspend fun awaitReady(initial: TeachbackSession, version: Long) = withTimeout(waitMillis) {
        var current = initial
        var failures = 0
        while (current.status == "RUNNING" && version == epoch) {
            delay(pollMillis)
            try {
                current = api.get(current.id); failures = 0; accept(current, version)
            } catch (cancel: CancellationException) { throw cancel }
            catch (error: Exception) {
                val retryable = error is java.io.IOException || (error is ApiException && (error.statusCode >= 500 || error.statusCode in setOf(408, 429)))
                if (!retryable || ++failures >= 3) throw error
            }
        }
    }
    fun pause() { epoch++; operation?.cancel(); update { it.copy(busy = false) } }
    fun close() { closed = true; epoch++; operation?.cancel(); scope.cancel(); attachmentJobs.clear(); attachmentGenerations.clear(); pendingTurns.clear(); sentTurns.clear(); sentNoteRevisions.clear(); createReceipts.clear(); selected.clear(); api.close(); mutable.value = TeachbackUiState() }
    private fun safeError(error: Exception): String = when {
        error is ApiException && error.code in teachbackAttachmentErrorMessages -> teachbackAttachmentErrorMessages.getValue(error.code!!)
        error is ApiException && error.code == "TEACHBACK_STALE_SOURCE" -> "讲义已更新，这份档案保留供回看。请新建教学档案。"
        error is ApiException && error.statusCode == 409 -> "教学档案已有更新，请查看最新内容后继续。讲解仍保留。"
        error is ApiException && error.statusCode in setOf(401, 403) -> "教学档案访问已失效，请检查登录。讲解仍保留。"
        error is IllegalArgumentException -> error.message ?: "请检查讲解内容"
        else -> "请求暂未完成，讲解仍保留。请刷新后再试。"
    }
}
