package com.keling.app.planet

import com.keling.app.network.*
import io.ktor.client.call.body
import io.ktor.client.engine.mock.*
import io.ktor.client.request.get
import io.ktor.client.request.post
import io.ktor.http.*
import kotlinx.coroutines.*
import kotlinx.serialization.json.*
import org.junit.Assert.*
import org.junit.Test
import java.io.IOException

class GenerationFeedbackTest {
    private val headers = headersOf(HttpHeaders.ContentType, "application/json")
    private val json = Json { encodeDefaults = true }
    private val secret = "Bearer raw-private-token /home/private/provider-response"
    private val stamp = "2026-11-29T00:00:00Z"
    private val draft = PlanetDraft("p", "数学", title = "已有星球", story = "探索", planetStyleIndex = 0,
        regions = listOf(PlanetRegion("r", "概念", "解释", estimatedMinutes = 5, lesson = "课文", objectives = listOf("理解"), questions = listOf(PlanetQuestion("q", "题目", listOf("甲", "乙"), 0, "解释")))), generatedBy = PlanetGenerator("fixture", "fixture", stamp), artwork = PlanetArtwork("generated", "已有图", "https://images.example.org/existing.png"))
    private fun payload(code: String, stage: String? = null) = buildJsonObject {
        put("code", "WRONG_TOP_CODE"); put("error", secret); put("diagnostic", secret)
        putJsonObject("failure") { put("code", code); if (stage != null) put("stage", stage); put("category", "false-category"); put("message", secret); put("suggestion", secret); put("retryable", false) }
    }

    @Test fun remoteProseAndFakeCategoryNeverReachFailureText() {
        val failure = readGenerationFailure(payload("CONTENT_REVIEW_FAILED", "review"))
        assertEquals("review", failure.category); assertTrue(failure.retryable)
        assertEquals("review", failure.stage)
        assertFalse(generationFailureText(failure).contains(secret))
        assertTrue(generationFailureText(failure).contains("答案、解释或依据"))
        val unknown = readGenerationFailure(payload(secret, secret))
        assertEquals("MODEL_FAILED", unknown.code); assertNull(unknown.stage)
        assertTrue(generationFailureText(unknown).contains("未返回可确认的具体原因"))
        assertFalse(generationFailureText(unknown).contains(secret))
    }

    @Test fun parallelFailedStagesDoNotGuessTheOrigin() {
        val progress = PlanetWorkProgress("planet", 2, stamp, stamp, listOf(
            PlanetWorkStep("review", "failed"), PlanetWorkStep("visual_prepare", "failed")))
        assertNull(planetGenerationFailure(ApiException(502, "ignored", "TIMEOUT"), progress).stage)
        val known = generationFailure("TIMEOUT", "visual_prepare")
        assertEquals("visual_prepare", planetGenerationFailure(ApiException(502, "ignored", "TIMEOUT", known), progress).stage)
        assertEquals("review", planetGenerationFailure(ApiException(502, "ignored", "TIMEOUT"), progress.copy(steps = progress.steps.take(1))).stage)
    }

    @Test fun remotePayloadCannotImpersonateClientConnectionFailure() {
        val remote = readGenerationFailure(payload("CLIENT_NETWORK", "compose"))
        assertEquals("MODEL_FAILED", remote.code); assertEquals("server", remote.origin)
        val local = planetGenerationFailure(IOException(secret))
        assertEquals("client", local.origin); assertTrue(generationFailureText(local).contains("手机暂时无法连接课灵服务"))
        assertFalse(generationFailureText(local).contains("模型服务")); assertFalse(generationFailureText(local).contains(secret))
        val upstream = readGenerationFailure(payload("NETWORK", "compose"))
        assertEquals("server", upstream.origin); assertTrue(generationFailureText(upstream).contains("模型服务"))
    }

    @Test fun localWaitTimeoutDoesNotClaimUpstreamTimedOut() = runBlocking {
        val error = try { withTimeout(1) { delay(100) }; error("expected timeout") } catch (e: TimeoutCancellationException) { e }
        val failure = planetGenerationFailure(error)
        assertEquals("CLIENT_TIMEOUT", failure.code); assertTrue(generationFailureText(failure).contains("手机等待课灵服务"))
        assertNull(failure.stage)
    }

    @Test fun httpGenerationFailureKeepsKnownReasonForFiveHundredAnd429WithoutRawBody() = runBlocking {
        var code = "NOT_CONFIGURED"; var status = HttpStatusCode.ServiceUnavailable
        val client = createApiHttpClient(MockEngine) { engine { addHandler { respond(payload(code, "compose").toString(), status, headers) } } }
        try {
            for (next in listOf("NOT_CONFIGURED" to HttpStatusCode.ServiceUnavailable, "PROVIDER_LIMIT" to HttpStatusCode.TooManyRequests, "PROVIDER_AUTH" to HttpStatusCode.BadGateway)) {
                code = next.first; status = next.second
                try { PlanetApi("account", client, "https://example.org/api").generate(GeneratePlanetInput("数学")); fail("Must fail") }
                catch (e: ApiException) { assertEquals(code, e.code); assertNotNull(e.generationFailure); assertFalse(e.message!!.contains(secret)); assertEquals("compose", e.generationFailure!!.stage); assertFalse(e.message!!.contains("余额")) }
            }
        } finally { client.close() }
    }

    @Test fun legacyHttpCodesHaveSafeFallbackAndNeverDisplayUnstructuredUpstreamText() = runBlocking {
        var status = HttpStatusCode.TooManyRequests
        val client = createApiHttpClient(MockEngine) { engine { addHandler { respond("upstream private token: $secret", status) } } }
        try {
            for (next in listOf(HttpStatusCode.Unauthorized to "AUTH_REQUIRED", HttpStatusCode.TooManyRequests to "RATE_LIMITED", HttpStatusCode.GatewayTimeout to "TIMEOUT", HttpStatusCode.BadGateway to "MODEL_FAILED")) {
                status = next.first
                try { client.post("https://example.org/api/learning/v1/planets/p/regenerate"); fail("Must fail") }
                catch (e: ApiException) { assertEquals(next.second, e.code); assertFalse(e.message!!.contains(secret)) }
            }
        } finally { client.close() }
    }

    @Test fun loginRegistrationAndTaskErrorsKeepOriginalNonGenerationSemantics() = runBlocking {
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            when {
                request.url.encodedPath.endsWith("/auth/login") -> respond("""{"error":"ignored","failure":null}""", HttpStatusCode.Unauthorized, headers)
                request.url.encodedPath.endsWith("/auth/register") -> respond("""{"error":"邮箱格式不正确","code":"VALIDATION"}""", HttpStatusCode.BadRequest, headers)
                else -> respond("""{"error":"任务已更新，请刷新","code":"REVISION_CONFLICT"}""", HttpStatusCode.Conflict, headers)
            }
        } } }
        try {
            for ((path, message) in listOf("/auth/login" to "邮箱或密码错误，请检查后重试", "/auth/register" to "邮箱格式不正确", "/tasks/one" to "任务已更新，请刷新")) {
                try { client.post("https://example.org/api$path"); fail("Must fail") }
                catch (e: ApiException) { assertEquals(message, e.message); assertNull(e.generationFailure) }
            }
        } finally { client.close() }
    }

    @Test fun failedAsyncJobUsesSafeStageAndNeverTrustsRawError() = runBlocking {
        val client = createApiHttpClient(MockEngine) { engine { addHandler { respond(JsonObject(payload("RESEARCH_INSUFFICIENT", "research") + mapOf("status" to JsonPrimitive("FAILED"))).toString(), HttpStatusCode.Accepted, headers) } } }
        try {
            try { PlanetApi("account", client).generate(GeneratePlanetInput("抽象词")); fail("Must fail") }
            catch (e: ApiException) { assertEquals("RESEARCH_INSUFFICIENT", e.code); assertTrue(e.message!!.contains("资料检索")); assertFalse(e.message!!.contains(secret)) }
        } finally { client.close() }
    }

    @Test fun partialArtworkWarningStaysOutsideSignedDraftAndAllowsConfirmation() = runBlocking {
        val fallback = draft.copy(artwork = PlanetArtwork("fallback", "默认图"))
        val raw = JsonObject(json.encodeToJsonElement(PlanetDraft.serializer(), fallback).jsonObject + ("futureSigned" to JsonPrimitive("keep")))
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertTrue(request.url.encodedPath.endsWith("/generate"))
            respond(buildJsonObject { put("draft", raw); put("draftToken", "signed"); putJsonArray("warnings") { add(payload("PROVIDER_LIMIT", "artwork").getValue("failure")) } }.toString(), HttpStatusCode.OK, headers)
        } } }
        val guest = GuestWorkspaces.create(client)
        try {
            val api = PlanetApi(guest.token, client)
            val generated = api.generate(GeneratePlanetInput("数学"))
            assertEquals(raw, generated.rawDraft); assertEquals("PROVIDER_LIMIT", generated.warnings.single().code)
            assertEquals("artwork", generated.warnings.single().stage); assertFalse(generationFailureText(generated.warnings.single()).contains(secret))
            val confirmed = api.confirm(generated, "confirm")
            assertEquals(fallback, confirmed.draft); assertEquals(raw, guest.learningPlanets.signedPreview(confirmed.id).rawDraft)
            assertFalse(raw.containsKey("warnings"))
        } finally { GuestWorkspaces.close(guest.token); client.close() }
    }

    @Test fun failedGuestRedrawRetainsExactOriginalImageQuestionsAndSignedPreview() = runBlocking {
        val client = createApiHttpClient(MockEngine) { engine { addHandler { respond(JsonObject(payload("PROVIDER_AUTH", "artwork") + ("status" to JsonPrimitive("FAILED"))).toString(), HttpStatusCode.Accepted, headers) } } }
        val guest = GuestWorkspaces.create(client)
        try {
            val api = PlanetApi(guest.token, client)
            val original = api.confirm(GeneratedPlanet(draft, "signed-original"), "confirm")
            assertTrue(runCatching { api.regenerate(original, null, "artwork", null, "补充外形要求", "redraw") }.isFailure)
            assertEquals(original, api.get(original.id)); assertEquals("signed-original", guest.learningPlanets.signedPreview(original.id).draftToken)
        } finally { GuestWorkspaces.close(guest.token); client.close() }
    }
}
