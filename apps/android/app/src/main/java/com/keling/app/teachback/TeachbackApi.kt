package com.keling.app.teachback

import com.keling.app.network.*
import com.keling.app.planet.*
import com.keling.app.learning.LearningNodeContent
import com.keling.app.learning.fingerprintKnowledgeNode
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.plugins.timeout
import io.ktor.client.request.*
import io.ktor.http.*
import kotlinx.serialization.json.*
import kotlinx.serialization.ExperimentalSerializationApi

@OptIn(ExperimentalSerializationApi::class)
private val teachbackSignedJson = Json { encodeDefaults = true; explicitNulls = false }

interface TeachbackService {
    suspend fun list(planetId: String, regionId: String): List<TeachbackSession>
    suspend fun start(planet: PlanetRecord, regionId: String, requestId: String): TeachbackSession
    suspend fun get(id: String): TeachbackSession
    suspend fun send(id: String, input: TeachbackTurnInput): TeachbackSession
    suspend fun cancel(id: String, input: TeachbackActionInput): TeachbackSession
    suspend fun repeat(id: String, input: TeachbackActionInput): TeachbackSession
    suspend fun listNode(courseId: String, nodeId: String): List<TeachbackSession> = emptyList()
    suspend fun startNode(courseId: String, node: LearningNodeContent, planet: PlanetRecord?, regionId: String?, requestId: String): TeachbackSession = error("节点教学尚未接入")
    suspend fun attachmentCapabilities(): TeachbackAttachmentCapabilities = TeachbackAttachmentCapabilities(emptyList())
    suspend fun addAttachment(id: String, input: TeachbackAttachmentInput): TeachbackAttachment = error("附件服务尚未接入")
    suspend fun attachment(id: String, attachmentId: String): TeachbackAttachment = error("附件服务尚未接入")
    suspend fun attachments(id: String): List<TeachbackAttachment> = emptyList()
    suspend fun cancelAttachment(id: String, attachmentId: String): TeachbackAttachment = error("附件服务尚未接入")
    fun close() {}
}

class TeachbackApi(private val token: String, private val client: HttpClient = KelingHttpClient.client, private val baseUrl: String = ApiConfig.actualBaseUrl) : TeachbackService {
    private val guest get() = GuestWorkspaces.find(token)
    private val guestTokens = mutableMapOf<String, String>()
    private val guestContexts = mutableMapOf<String, Pair<String, String>>()
    private val guestNodeContexts = mutableMapOf<String, Pair<String, String>>()
    private val guestSources = mutableMapOf<String, TeachbackNodeSource>()
    private fun guestNodeIsCurrent(source: TeachbackNodeSource): Boolean {
        val workspace = guest ?: return true
        val current = runCatching { workspace.graphDocument(source.courseId).nodes.find { it.id == source.id } }.getOrNull() ?: return false
        return fingerprintKnowledgeNode(LearningNodeContent(current.id,current.name,current.description,current.parentIds)) == source.fingerprint
    }
    private fun received(session: TeachbackSession): TeachbackSession {
        checkOpen()
        if (guest == null) return session
        session.source.node?.let { source -> guestSources[session.id] = source; if (!guestNodeIsCurrent(source)) return session.copy(sourceStatus = "STALE") }
        guest?.rememberNodeEvidence(session)
        guest?.learningPlanets?.list()?.firstOrNull { it.id == session.planetId || it.courseId == session.courseId }?.let { planet ->
            session.turns.forEach { turn -> guest?.learningPlanets?.rememberNotebook(planet.id,PlanetNotebookEntry(turn.id,"teachback",session.regionTitle,"我：${turn.studentText}\n星芽：${turn.assistant?.reflection.orEmpty()}\n${turn.assistant?.question.orEmpty()}",turn.createdAt)) }
        }
        return session
    }
    private fun requireCurrentGuestNode(id: String) { guestSources[id]?.let { if (!guestNodeIsCurrent(it)) throw ApiException(409,"知识点已变化，请新建教学档案","TEACHBACK_STALE_SOURCE") } }
    private fun url(path: String = "") = "$baseUrl/learning/v1/teachback/sessions$path"
    private fun checkOpen() { if (token.startsWith("guest-memory:")) requireNotNull(guest) { "游客体验已结束" }.ensureOpen() }
    private fun HttpRequestBuilder.auth(id: String? = null) {
        if (!token.startsWith("guest-memory:")) bearerAuth(token)
        else if (id != null) header("X-Teachback-Token", requireNotNull(guestTokens[id]) { "教学档案凭据已失效" })
    }
    private fun safeId(id: String): String { require(id.matches(Regex("[A-Za-z0-9_-]{1,200}"))) { "教学档案编号无效" }; return id }
    override suspend fun list(planetId: String, regionId: String): List<TeachbackSession> {
        checkOpen()
        return if (guest != null) guestContexts.filterValues { it == planetId to regionId }.keys.toList().map { get(it) }
        else client.get(url()) { auth(); parameter("planetId", planetId); parameter("regionId", regionId) }.body<TeachbackList>().sessions
    }
    override suspend fun listNode(courseId: String, nodeId: String): List<TeachbackSession> {
        checkOpen()
        return if (guest != null) guestNodeContexts.filterValues { it == courseId to nodeId }.keys.toList().map { get(it) }
        else client.get(url()) { auth(); parameter("courseId", courseId); parameter("nodeId", nodeId) }.body<TeachbackList>().sessions
    }
    override suspend fun startNode(courseId: String, node: LearningNodeContent, planet: PlanetRecord?, regionId: String?, requestId: String): TeachbackSession {
        checkOpen()
        val signed = if (guest != null) planet?.let { guest!!.learningPlanets.signedPreview(it.id) } ?: throw IllegalArgumentException("游客节点教学需要先生成学习星球") else null
        val body = buildJsonObject {
            put("courseId", courseId); put("clientRequestId", requestId)
            if (signed == null) put("nodeId", node.id) else {
                put("node", teachbackSignedJson.encodeToJsonElement(LearningNodeContent.serializer(), node))
                putJsonObject("preview") { put("draft", signed.rawDraft ?: teachbackSignedJson.encodeToJsonElement(PlanetDraft.serializer(), signed.draft)); put("draftToken", signed.draftToken) }
                if (regionId != null) put("regionId", regionId)
            }
        }
        val result = client.post(url()) { auth(); contentType(ContentType.Application.Json); setBody(body) }.body<TeachbackEnvelope>()
        checkOpen()
        if (signed != null) {
            guestTokens[result.session.id] = requireNotNull(result.sessionToken?.takeIf { it.isNotBlank() }) { "未收到教学档案凭据，请重试" }
            guestNodeContexts[result.session.id] = courseId to node.id
        }
        return received(result.session)
    }
    override suspend fun start(planet: PlanetRecord, regionId: String, requestId: String): TeachbackSession {
        checkOpen(); require(planet.draft.regions.any { it.id == regionId }) { "请选择当前星球的学习区域" }
        val signed = guest?.learningPlanets?.signedPreview(planet.id)
        val body = buildJsonObject {
            if (signed == null) put("planetId", planet.id) else putJsonObject("preview") {
                put("draft", signed.rawDraft ?: teachbackSignedJson.encodeToJsonElement(PlanetDraft.serializer(), signed.draft)); put("draftToken", signed.draftToken)
            }
            put("regionId", regionId); put("clientRequestId", requestId)
        }
        val result = client.post(url()) { auth(); contentType(ContentType.Application.Json); setBody(body) }.body<TeachbackEnvelope>()
        checkOpen()
        if (signed != null) {
            guestTokens[result.session.id] = requireNotNull(result.sessionToken?.takeIf { it.isNotBlank() }) { "未收到教学档案凭据，请重试" }
            guestContexts[result.session.id] = planet.id to regionId
        }
        return received(result.session)
    }
    override suspend fun get(id: String): TeachbackSession { checkOpen(); return received(client.get(url("/${safeId(id)}")) { auth(id) }.body<TeachbackEnvelope>().session) }
    override suspend fun send(id: String, input: TeachbackTurnInput): TeachbackSession {
        checkOpen(); require(input.text.isNotBlank() && input.text.length <= TEACHBACK_MAX_TEXT) { "请写下讲解，最多4000字" }
        requireCurrentGuestNode(id)
        return received(client.post(url("/${safeId(id)}/turns")) { auth(id); contentType(ContentType.Application.Json); setBody(input) }.body<TeachbackEnvelope>().session)
    }
    override suspend fun attachmentCapabilities(): TeachbackAttachmentCapabilities {
        checkOpen()
        return client.get("$baseUrl/learning/v1/teachback/attachment-capabilities") { auth() }.body()
    }
    override suspend fun addAttachment(id: String, input: TeachbackAttachmentInput): TeachbackAttachment {
        checkOpen(); requireCurrentGuestNode(id)
        return client.post(url("/${safeId(id)}/attachments")) {
            auth(id); contentType(ContentType.Application.Json); timeout { requestTimeoutMillis = 95_000 }; setBody(input)
        }.body<TeachbackAttachmentResponse>().attachment.also { checkOpen() }
    }
    override suspend fun attachment(id: String, attachmentId: String): TeachbackAttachment {
        checkOpen()
        return client.get(url("/${safeId(id)}/attachments/${safeId(attachmentId)}")) { auth(id) }.body<TeachbackAttachmentResponse>().attachment.also { checkOpen() }
    }
    override suspend fun attachments(id: String): List<TeachbackAttachment> {
        checkOpen()
        return client.get(url("/${safeId(id)}/attachments")) { auth(id) }.body<TeachbackAttachmentList>().attachments.also { checkOpen() }
    }
    override suspend fun cancelAttachment(id: String, attachmentId: String): TeachbackAttachment {
        checkOpen()
        return client.post(url("/${safeId(id)}/attachments/${safeId(attachmentId)}/cancel")) { auth(id) }.body<TeachbackAttachmentResponse>().attachment.also { checkOpen() }
    }
    override suspend fun cancel(id: String, input: TeachbackActionInput): TeachbackSession = action(id, "cancel", input)
    override suspend fun repeat(id: String, input: TeachbackActionInput): TeachbackSession = action(id, "rounds", input)
    private suspend fun action(id: String, path: String, input: TeachbackActionInput): TeachbackSession {
        checkOpen(); if (path == "rounds") requireCurrentGuestNode(id)
        return received(client.post(url("/${safeId(id)}/$path")) { auth(id); contentType(ContentType.Application.Json); setBody(input) }.body<TeachbackEnvelope>().session)
    }
    override fun close() { guestTokens.clear(); guestContexts.clear(); guestNodeContexts.clear(); guestSources.clear() }
}
