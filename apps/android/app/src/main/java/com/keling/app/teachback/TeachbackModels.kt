package com.keling.app.teachback

import com.keling.app.planet.PlanetSource
import kotlinx.serialization.Serializable

@Serializable data class TeachbackEvidence(val kind: String, val id: String, val quote: String)
@Serializable data class TeachbackNodeCriterion(val kind: String, val supported: Boolean, val reason: String, val evidence: List<TeachbackEvidence>)
@Serializable data class TeachbackNodeAssessment(val nodeId: String, val verdict: String, val reason: String, val criteria: List<TeachbackNodeCriterion>)
@Serializable data class TeachbackNodeSource(val id: String, val name: String, val description: String, val parentIds: List<String>, val courseId: String, val fingerprint: String)
@Serializable data class TeachbackObservation(val text: String, val evidence: List<TeachbackEvidence>)
@Serializable data class TeachbackReview(val explained: List<TeachbackObservation>, val needsClarification: List<TeachbackObservation>, val transfer: List<TeachbackObservation>, val nextStep: String)
@Serializable data class TeachbackAssistant(val reflection: String, val question: String, val focus: String, val sourceIds: List<String>, val evidence: List<TeachbackEvidence>, val review: TeachbackReview? = null, val nodeAssessment: TeachbackNodeAssessment? = null)
@Serializable data class TeachbackError(val code: String, val message: String)
@Serializable data class TeachbackTurn(val id: String, val requestId: String, val round: Int, val phase: String, val studentText: String, val usedNotes: Boolean, val status: String, val assistant: TeachbackAssistant? = null, val error: TeachbackError? = null, val createdAt: String, val completedAt: String? = null)
@Serializable data class TeachbackSource(val fingerprint: String, val savedAt: String, val lesson: String, val objectives: List<String>, val sources: List<PlanetSource>, val node: TeachbackNodeSource? = null)
@Serializable data class TeachbackSession(val id: String, val planetId: String, val regionId: String, val subject: String, val regionTitle: String, val version: Int, val round: Int, val phase: String, val status: String, val sourceStatus: String, val source: TeachbackSource, val turns: List<TeachbackTurn>, val createdAt: String, val updatedAt: String, val maxRounds: Int, val courseId: String? = null, val nodeId: String? = null)
@Serializable data class TeachbackEnvelope(val session: TeachbackSession, val sessionToken: String? = null) {
    override fun toString() = "TeachbackEnvelope(session=${session.id}, sessionToken=[redacted])"
}
@Serializable data class TeachbackList(val sessions: List<TeachbackSession>)
@Serializable data class TeachbackTurnInput(val clientRequestId: String, val expectedVersion: Int, val text: String, val usedNotes: Boolean)
@Serializable data class TeachbackActionInput(val clientRequestId: String, val expectedVersion: Int)

const val TEACHBACK_MAX_TEXT = 4000
fun teachbackCanSend(session: TeachbackSession): Boolean = session.status == "READY" && session.sourceStatus in setOf("CURRENT", "SNAPSHOT") && session.phase in setOf("explain", "clarify", "transfer")
fun teachbackCanRepeat(session: TeachbackSession): Boolean = session.status == "READY" && session.sourceStatus in setOf("CURRENT", "SNAPSHOT") && session.phase == "review" && session.round < session.maxRounds
fun teachbackPhaseLabel(phase: String): String = when (phase) { "explain" -> "讲给星芽"; "clarify" -> "补讲疑点"; "transfer" -> "换个情境再教"; "review" -> "教学档案"; else -> "教星芽" }
