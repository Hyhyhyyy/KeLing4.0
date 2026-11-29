package com.keling.app.teachback

import com.keling.app.network.ApiException
import com.keling.app.planet.PlanetRecord
import com.keling.app.learning.LearningNodeContent
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import java.util.UUID

data class TeachbackDraft(val text: String = "", val usedNotes: Boolean = false, val notesViewed: Boolean = false, val notesRevision: Int = 0)
data class TeachbackUiState(val context: String = "", val sessions: List<TeachbackSession> = emptyList(), val activeId: String? = null, val drafts: Map<String, TeachbackDraft> = emptyMap(), val busy: Boolean = false, val error: String? = null) {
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
            try { block(version) }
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
        val n = node; val c = courseId
        val sessions = if (n != null && c != null) api.listNode(c, n.id) else api.list((planet ?: return@launchAction).id, regionId)
        if (version != epoch) return@launchAction
        val active = mutable.value.activeId?.takeIf { id -> sessions.any { it.id == id } }
            ?: selected[mutable.value.context]?.takeIf { id -> sessions.any { it.id == id } }
            ?: sessions.maxByOrNull { it.updatedAt }?.id
        update { it.copy(sessions = sessions.sortedByDescending { s -> s.updatedAt }, activeId = active) }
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
    }
    fun select(id: String) {
        if (closed || mutable.value.busy || mutable.value.sessions.none { it.id == id }) return
        selected[mutable.value.context] = id; update { it.copy(activeId = id, error = null) }
        launchAction { version -> val result = api.get(id); accept(result, version); awaitReady(result, version) }
    }
    fun edit(text: String) = editDraft { it.copy(text = text.take(TEACHBACK_MAX_TEXT)) }
    fun setUsedNotes(value: Boolean) = editDraft { it.copy(usedNotes = value || it.notesViewed) }
    fun markNotesViewed() = editDraft { it.copy(usedNotes = true, notesViewed = true, notesRevision = it.notesRevision + 1) }
    fun viewEvidence(evidence: List<TeachbackEvidence>) { if (evidence.any { it.kind in setOf("lesson", "source", "node") }) markNotesViewed() }
    private fun editDraft(block: (TeachbackDraft) -> TeachbackDraft) {
        val id = mutable.value.activeId ?: return
        update { it.copy(drafts = it.drafts + (id to block(it.drafts[id] ?: TeachbackDraft()))) }
    }
    fun restore(turn: TeachbackTurn) {
        val session = mutable.value.current ?: return
        if (mutable.value.busy || !teachbackCanSend(session) || turn.phase != session.phase || turn.round != session.round) return
        editDraft { it.copy(text = turn.studentText, usedNotes = it.notesViewed || turn.usedNotes) }
    }
    fun send() {
        val session = mutable.value.current ?: return
        val draft = mutable.value.draft
        if (!teachbackCanSend(session) || draft.text.isBlank()) return
        launchAction { version ->
            // An unanswered transport request is retried with its original receipt before any new input.
            val input = pendingTurns[session.id] ?: TeachbackTurnInput(UUID.randomUUID().toString(), session.version, draft.text, draft.usedNotes)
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
            val next = if (sent?.status == "SUCCEEDED" && input.text == receipt?.text) TeachbackDraft(usedNotes = viewedAfterSend, notesViewed = viewedAfterSend, notesRevision = input.notesRevision) else input
            old.copy(sessions = (old.sessions.filterNot { it.id == session.id } + session).sortedByDescending { it.updatedAt }, drafts = old.drafts + (session.id to next))
        }
        if (sent != null && sent.status != "RUNNING") { sentTurns.remove(session.id); sentNoteRevisions.remove(session.id) }
    }
    private suspend fun awaitReady(initial: TeachbackSession, version: Long) = withTimeout(waitMillis) {
        var current = initial
        while (current.status == "RUNNING" && version == epoch) {
            delay(pollMillis); current = api.get(current.id); accept(current, version)
        }
    }
    fun pause() { epoch++; operation?.cancel(); update { it.copy(busy = false) } }
    fun close() { closed = true; epoch++; operation?.cancel(); scope.cancel(); pendingTurns.clear(); sentTurns.clear(); sentNoteRevisions.clear(); createReceipts.clear(); selected.clear(); api.close(); mutable.value = TeachbackUiState() }
    private fun safeError(error: Exception): String = when {
        error is ApiException && error.code == "TEACHBACK_STALE_SOURCE" -> "讲义已更新，这份档案保留供回看。请新建教学档案。"
        error is ApiException && error.statusCode == 409 -> "教学档案已有更新，请查看最新内容后继续。讲解仍保留。"
        error is ApiException && error.statusCode in setOf(401, 403) -> "教学档案访问已失效，请检查登录。讲解仍保留。"
        error is IllegalArgumentException -> error.message ?: "请检查讲解内容"
        else -> "请求暂未完成，讲解仍保留。请刷新后再试。"
    }
}
