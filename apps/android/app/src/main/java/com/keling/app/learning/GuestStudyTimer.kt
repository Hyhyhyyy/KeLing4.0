package com.keling.app.learning

import com.keling.app.network.ApiException
import java.time.Instant
import java.util.UUID

/** One memory-only timer per guest workspace. Receipts prevent repeat stop from crediting twice. */
internal fun stableGuestClock(): () -> Long { val epoch = System.currentTimeMillis(); val tick = monotonicMillis(); return { epoch + monotonicMillis() - tick } }
class GuestStudyTimer(private val ensureOpen: () -> Unit, private val courseName: (String, String?) -> String,
    private val credit: (String, String, Long, Long) -> Int, private val clock: () -> Long = stableGuestClock()) {
    private var session: StudyTimerSession? = null
    private val receipts = linkedMapOf<String, Pair<String, StudyTimerResponse>>()
    private fun now() = Instant.ofEpochMilli(clock()).toString()
    private fun snapshot(): StudyTimerResponse {
        val stamp = now()
        return StudyTimerResponse(session?.let { it.copy(elapsedMs = studyTimerElapsed(it, Instant.parse(stamp).toEpochMilli()), asOf = stamp) }, stamp)
    }
    fun get(): StudyTimerResponse { ensureOpen(); return snapshot() }
    fun runningInterval(): Triple<String, Long, Long>? { ensureOpen(); val current = session?.takeIf { it.status == "RUNNING" } ?: return null; return Triple(current.courseId, Instant.parse(current.asOf).toEpochMilli(), clock()) }
    private fun receipt(id: String, signature: String, action: () -> StudyTimerResponse): StudyTimerResponse {
        ensureOpen(); require(id.isNotBlank())
        receipts[id]?.let { if (it.first != signature) throw ApiException(409, "此请求编号已用于其他操作"); return it.second }
        return action().also { receipts[id] = signature to it; while (receipts.size > 512) receipts.remove(receipts.keys.first()) }
    }
    fun start(input: StudyTimerStartInput): StudyTimerResponse = receipt(input.clientRequestId, "start:${input.courseId}:${input.taskId}") {
        if (session?.status in setOf("RUNNING", "PAUSED")) throw ApiException(409, "已有未结束的学习，请先停止保存")
        val name = courseName(input.courseId, input.taskId); val stamp = now()
        session = StudyTimerSession(UUID.randomUUID().toString(), input.courseId, name, input.taskId, "RUNNING", 1, 0, stamp, stamp, stamp, stamp, 0)
        snapshot()
    }
    fun action(id: String, input: StudyTimerActionInput): StudyTimerResponse = receipt(input.clientRequestId, "$id:${input.action}:${input.expectedVersion}") {
        val current = session?.takeIf { it.id == id } ?: throw ApiException(404, "学习计时不存在")
        if (current.version != input.expectedVersion || current.status == "STOPPED") throw ApiException(409, "学习计时已有更新，请刷新")
        require(input.action in setOf("pause", "resume", "stop"))
        if (input.action == "pause" && current.status != "RUNNING" || input.action == "resume" && current.status != "PAUSED") throw ApiException(409, "计时状态已有变化")
        val stamp = now(); val elapsed = studyTimerElapsed(current, Instant.parse(stamp).toEpochMilli())
        val stopped = input.action == "stop"; val running = input.action == "resume"
        val newlyCredited = if (current.status == "RUNNING") credit(current.courseId, current.id, Instant.parse(current.asOf).toEpochMilli(), Instant.parse(stamp).toEpochMilli()) else 0
        session = current.copy(status = if(stopped) "STOPPED" else if(running) "RUNNING" else "PAUSED", version = current.version + 1, elapsedMs = elapsed, asOf = stamp, runningSince = if(running) stamp else null, updatedAt = stamp, creditedMinutes = current.creditedMinutes + newlyCredited)
        snapshot()
    }
    fun close() { session = null; receipts.clear() }
}
