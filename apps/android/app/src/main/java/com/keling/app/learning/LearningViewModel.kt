package com.keling.app.learning

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keling.app.network.ApiException
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import java.time.Instant
import java.util.UUID

data class LearningUiState(val timer: StudyTimerSession? = null, val receivedAtElapsedMs: Long = 0, val busy: Boolean = false, val loaded: Boolean = false, val error: String? = null, val notice: String? = null,
    val mastery: Map<String, CourseMastery> = emptyMap(), val masteryErrors: Map<String, String> = emptyMap())
class LearningViewModel(val token: String, private val api: LearningService = LearningApi(token)): ViewModel() {
    private val mutable = MutableStateFlow(LearningUiState()); val state = mutable.asStateFlow()
    private val watched = mutableSetOf<String>(); private val loadingMastery = mutableSetOf<String>(); private val pendingMastery = mutableSetOf<String>()
    private val receipts = mutableMapOf<String, String>()
    private var closed = false
    private fun accept(value: StudyTimerResponse) {
        if (closed) return
        if (value.session?.status in setOf("RUNNING", "PAUSED")) receipts.keys.filter { it.startsWith("start:") }.forEach(receipts::remove)
        val snapshot = value.session?.let { it.copy(elapsedMs = studyTimerElapsed(it, Instant.parse(value.serverNow).toEpochMilli()), asOf = value.serverNow) }
        mutable.update { it.copy(timer = snapshot, loaded = true, receivedAtElapsedMs = monotonicMillis()) }
    }
    fun refresh(includeMastery: Boolean = true) {
        if (closed || mutable.value.busy) return
        mutable.update { it.copy(busy = true, error = null) }
        viewModelScope.launch {
            try { accept(api.timer()) }
            catch (e: CancellationException) { throw e }
            catch (_: Exception) { if (!closed) mutable.update { it.copy(error = "计时状态暂未同步，请刷新后继续") } }
            finally { if (!closed) mutable.update { it.copy(busy = false) } }
        }
        if (includeMastery) watched.toList().forEach(::refreshMastery)
    }
    fun watchCourses(ids: List<String>) { ids.filter(String::isNotBlank).forEach { if (watched.add(it)) refreshMastery(it) } }
    fun refreshMastery(courseId: String) {
        if (closed) return
        if (!loadingMastery.add(courseId)) { pendingMastery.add(courseId); return }
        watched.add(courseId)
        viewModelScope.launch {
            try { val result = api.mastery(courseId); if (!closed) mutable.update { it.copy(mastery = it.mastery + (courseId to result), masteryErrors = it.masteryErrors - courseId) } }
            catch (e: CancellationException) { throw e }
            catch (_: Exception) { if (!closed) mutable.update { it.copy(masteryErrors = it.masteryErrors + (courseId to "节点进度暂未同步，请重试")) } }
            finally { loadingMastery.remove(courseId); if (!closed && pendingMastery.remove(courseId)) refreshMastery(courseId) }
        }
    }
    private fun mutate(key: String, request: suspend (String) -> StudyTimerResponse) {
        if (closed || mutable.value.busy || !mutable.value.loaded) return
        val receipt = receipts.getOrPut(key) { UUID.randomUUID().toString() }
        mutable.update { it.copy(busy = true, error = null, notice = null) }
        viewModelScope.launch {
            try {
                val value = request(receipt); accept(value); receipts.remove(key)
                if (!closed && value.session?.status == "STOPPED") mutable.update { it.copy(notice = "本次已保存 ${studyTimerLabel(value.session.elapsedMs)}") }
            } catch (e: CancellationException) { throw e }
            catch (e: Exception) {
                if (e is ApiException && e.statusCode in 400..499) receipts.remove(key)
                if (!closed) mutable.update { it.copy(error = when {
                    e is ApiException && e.code == "TIMER_ACTIVE" -> "已有未结束的学习，请先停止并保存"
                    e is ApiException && e.code == "NOT_FOUND" -> "课程或计时已不存在，请刷新"
                    e is ApiException && (e.code == "TIMER_CONFLICT" || e.statusCode == 409) -> "计时已在其他地方更新，请查看最新状态"
                    e is ApiException && e.statusCode in setOf(401, 403) -> "登录状态已失效，请重新登录"
                    e is IllegalArgumentException -> "请选择有效的课程与任务"
                    else -> "操作暂未确认。计时状态已保留，请刷新后再试"
                }) }
                if (e is ApiException && e.statusCode == 409) try { accept(api.timer()) } catch (cancel: CancellationException) { throw cancel } catch (_: Exception) { }
            } finally { if (!closed) mutable.update { it.copy(busy = false) } }
        }
    }
    fun start(courseId: String, taskId: String? = null) {
        if (mutable.value.timer?.status in setOf("RUNNING", "PAUSED")) return
        mutate("start:$courseId:$taskId") { api.start(StudyTimerStartInput(courseId, taskId, it)) }
    }
    fun action(action: String) {
        val timer = mutable.value.timer ?: return
        if (timer.status == "STOPPED" || action !in setOf("pause", "resume", "stop")) return
        mutate("${timer.id}:$action:${timer.version}") { api.action(timer.id, StudyTimerActionInput(action, timer.version, it)) }
    }
    fun shutdown() { closed = true; viewModelScope.cancel(); receipts.clear(); watched.clear(); loadingMastery.clear(); pendingMastery.clear(); mutable.value = LearningUiState() }
}
