package com.keling.app.teachback

import com.keling.app.network.*
import com.keling.app.planet.*
import io.ktor.client.HttpClient
import io.ktor.client.call.body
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
    fun close() {}
}

class TeachbackApi(private val token: String, private val client: HttpClient = KelingHttpClient.client, private val baseUrl: String = ApiConfig.actualBaseUrl) : TeachbackService {
    private val guest get() = GuestWorkspaces.find(token)
    private val guestTokens = mutableMapOf<String, String>()
    private val guestContexts = mutableMapOf<String, Pair<String, String>>()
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
        return result.session
    }
    override suspend fun get(id: String): TeachbackSession { checkOpen(); return client.get(url("/${safeId(id)}")) { auth(id) }.body<TeachbackEnvelope>().session.also { checkOpen() } }
    override suspend fun send(id: String, input: TeachbackTurnInput): TeachbackSession {
        checkOpen(); require(input.text.isNotBlank() && input.text.length <= TEACHBACK_MAX_TEXT) { "请写下讲解，最多4000字" }
        return client.post(url("/${safeId(id)}/turns")) { auth(id); contentType(ContentType.Application.Json); setBody(input) }.body<TeachbackEnvelope>().session.also { checkOpen() }
    }
    override suspend fun cancel(id: String, input: TeachbackActionInput): TeachbackSession = action(id, "cancel", input)
    override suspend fun repeat(id: String, input: TeachbackActionInput): TeachbackSession = action(id, "rounds", input)
    private suspend fun action(id: String, path: String, input: TeachbackActionInput): TeachbackSession {
        checkOpen(); return client.post(url("/${safeId(id)}/$path")) { auth(id); contentType(ContentType.Application.Json); setBody(input) }.body<TeachbackEnvelope>().session.also { checkOpen() }
    }
    override fun close() { guestTokens.clear(); guestContexts.clear() }
}
