package com.keling.app.learning

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.*
import java.security.MessageDigest
import java.time.Instant

@Serializable data class LearningNodeContent(val id: String, val name: String, val description: String, val parentIds: List<String>)
@Serializable data class NodeMasteryEvidenceSummary(val sessionId: String, val round: Int, val turnId: String, val reviewedAt: String)
@Serializable data class NodeMastery(val id: String, val name: String, val description: String, val parentIds: List<String>, val fingerprint: String, val status: String, val evidence: NodeMasteryEvidenceSummary? = null) {
    fun content() = LearningNodeContent(id, name, description, parentIds)
}
@Serializable data class CourseMastery(val courseId: String, val mastered: Int, val total: Int, val ratio: Double, val nodes: List<NodeMastery>)
@Serializable data class StudyTimerSession(val id: String, val courseId: String, val courseName: String, val taskId: String? = null, val status: String, val version: Int, val elapsedMs: Long, val asOf: String, val runningSince: String? = null, val startedAt: String, val updatedAt: String, val creditedMinutes: Int)
@Serializable data class StudyTimerResponse(val session: StudyTimerSession? = null, val serverNow: String)
@Serializable data class StudyTimerStartInput(val courseId: String, val taskId: String? = null, val clientRequestId: String)
@Serializable data class StudyTimerActionInput(val action: String, val expectedVersion: Int, val clientRequestId: String)

private fun jsTrim(value: String) = value.trim { it in "\u0009\u000A\u000B\u000C\u000D\u0020\u00A0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200A\u2028\u2029\u202F\u205F\u3000\uFEFF" }
fun knowledgeNodeContentKey(node: LearningNodeContent): String = buildJsonArray {
    add(node.id); add(jsTrim(node.name).replace("\r\n", "\n")); add(jsTrim(node.description).replace("\r\n", "\n"))
    add(buildJsonArray { node.parentIds.distinct().sorted().forEach { add(it) } })
}.toString()
fun fingerprintKnowledgeNode(node: LearningNodeContent): String = MessageDigest.getInstance("SHA-256").digest(knowledgeNodeContentKey(node).toByteArray(Charsets.UTF_8)).joinToString("") { "%02x".format(it) }
fun studyTimerElapsed(session: StudyTimerSession, now: Long = System.currentTimeMillis()): Long = (session.elapsedMs + if (session.status == "RUNNING") (now - Instant.parse(session.asOf).toEpochMilli()).coerceAtLeast(0) else 0).coerceAtLeast(0)
fun studyTimerLabel(ms: Long): String { val seconds = ms.coerceAtLeast(0) / 1000; return "%02d:%02d:%02d".format(seconds / 3600, (seconds / 60) % 60, seconds % 60) }
fun studyDurationLabel(ms: Long): String = if (ms.coerceAtLeast(0) < 60000) "${ms.coerceAtLeast(0) / 1000} 秒" else "${ms / 60000} 分 ${ms / 1000 % 60} 秒"
fun monotonicMillis(): Long = System.nanoTime() / 1_000_000
fun displayedTimerElapsed(state: LearningUiState, elapsedNow: Long): Long = state.timer?.let { (it.elapsedMs + if (it.status == "RUNNING") (elapsedNow - state.receivedAtElapsedMs).coerceAtLeast(0) else 0).coerceAtLeast(0) } ?: 0

fun projectGraphMastery(document: com.keling.app.graph.GraphDocument, mastery: CourseMastery?): com.keling.app.graph.GraphDocument = document.copy(nodes = document.nodes.map { node ->
    val current = mastery?.nodes?.find { it.id == node.id }
    val fp = fingerprintKnowledgeNode(LearningNodeContent(node.id, node.name, node.description, node.parentIds))
    node.copy(masteryLevel = if (current?.status == "mastered" && current.fingerprint == fp) 1f else 0f)
})
