package com.keling.app.planet

import com.keling.app.network.*
import io.ktor.client.engine.mock.*
import io.ktor.http.*
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.json.*
import org.junit.Assert.*
import org.junit.Test

class GenerationFailureReasonsTest {
    private val headers = headersOf(HttpHeaders.ContentType, "application/json")
    private val privateText = "private upstream body must never be displayed"
    private fun payload(code: String, reasons: JsonElement, stage: String = "review") = buildJsonObject {
        put("error", privateText); put("diagnostic", privateText)
        putJsonObject("failure") {
            put("code", code); put("stage", stage); put("reasons", reasons)
            put("message", privateText); put("suggestion", privateText); put("category", "injected"); put("retryable", false)
        }
    }
    private fun reasons(vararg values: String) = JsonArray(values.map(::JsonPrimitive))

    @Test fun artworkContentRejectionRebuildsSafeMessageForFailureAndWarning() {
        val raw = payload("ARTWORK_CONTENT_REJECTED", reasons("UNIT_MISMATCH", privateText), "artwork")
        val failure = readGenerationFailure(raw)
        assertEquals("ARTWORK_CONTENT_REJECTED", failure.code)
        assertEquals("review", failure.category)
        assertEquals("生成图片与主题主体、图形或无文字要求不符。", failure.message)
        assertEquals("请重试，或补充主体与外形要求。", failure.suggestion)
        assertTrue(failure.retryable); assertTrue(failure.reasons.isEmpty())
        assertEquals("artwork", failure.stage)
        assertFalse(generationFailureText(failure).contains(privateText))
        val warning = readGenerationWarnings(buildJsonObject { putJsonArray("warnings") { add(raw.getValue("failure")) } }).single()
        assertEquals(failure, warning)
    }

    @Test fun artworkContentRejectionKeepsSpecificCodeThroughHttpAndFailedPolling() = runBlocking {
        for (polling in listOf(false, true)) {
            var calls = 0
            val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
                calls++
                if (polling && request.url.encodedPath.endsWith("/generate")) respond("""{"jobId":"image-review-job","status":"RUNNING"}""", HttpStatusCode.Accepted, headers)
                else {
                    val body = if (polling) JsonObject(payload("ARTWORK_CONTENT_REJECTED", reasons(), "artwork") + ("status" to JsonPrimitive("FAILED")))
                    else payload("ARTWORK_CONTENT_REJECTED", reasons(), "artwork")
                    respond(body.toString(), if (polling) HttpStatusCode.OK else HttpStatusCode.UnprocessableEntity, headers)
                }
            } } }
            try {
                try { PlanetApi("fixture-account", client).generate(GeneratePlanetInput("图形星球")); fail("Must reject") }
                catch (error: ApiException) {
                    assertEquals("ARTWORK_CONTENT_REJECTED", error.code)
                    assertEquals("review", planetGenerationFailure(error).category)
                    assertTrue(error.message!!.contains("生成图片与主题主体、图形或无文字要求不符。"))
                    assertFalse(error.message!!.contains(privateText))
                    assertEquals(if (polling) 2 else 1, calls)
                }
            } finally { client.close() }
        }
    }

    @Test fun everyReasonAndAllowedCodeMatchesExecutedSharedContract() {
        val fixture = javaClass.classLoader!!.getResourceAsStream("generation-failure-reasons.json")!!.bufferedReader().use { Json.parseToJsonElement(it.readText()).jsonObject }
        assertEquals(23, fixture.getValue("reasonCount").jsonPrimitive.int)
        val cases = fixture.getValue("cases").jsonArray
        assertEquals(31, cases.size)
        for (item in cases) {
            val value = item.jsonObject
            val code = value.getValue("code").jsonPrimitive.content
            val reason = value.getValue("reason").jsonPrimitive.content
            val expected = value.getValue("expected").jsonObject
            val actual = readGenerationFailure(payload(code, reasons(reason)))
            assertEquals(listOf(reason), actual.reasons)
            assertEquals(expected.getValue("message").jsonPrimitive.content, actual.message)
            assertEquals(expected.getValue("suggestion").jsonPrimitive.content, actual.suggestion)
            assertEquals(expected.getValue("category").jsonPrimitive.content, actual.category)
            assertEquals(expected.getValue("retryable").jsonPrimitive.boolean, actual.retryable)
            assertFalse(generationFailureText(actual).contains(privateText))
        }
    }

    @Test fun reasonsRejectUnknownWrongCodeNonStringsDuplicatesAndMoreThanThree() {
        val raw = buildJsonArray {
            add(privateText); add(JsonNull); add(1); add(false); add(buildJsonObject { put("message", privateText) })
            add("GRAPH_INVALID"); add("ANSWER_EXPLANATION_CONFLICT"); add("ANSWER_EXPLANATION_CONFLICT")
            add("ORDER_BASIS_MISSING"); add("UNIT_MISMATCH"); add("SOURCE_SUPPORT_MISSING")
        }
        val result = readGenerationFailure(payload("CONTENT_REVIEW_FAILED", raw))
        assertEquals(listOf("ANSWER_EXPLANATION_CONFLICT", "ORDER_BASIS_MISSING", "UNIT_MISMATCH"), result.reasons)
        assertFalse(result.message.contains("图谱")); assertFalse(result.message.contains(privateText))
        assertEquals(generationFailure("TIMEOUT").message, readGenerationFailure(payload("TIMEOUT", raw)).message)
        assertTrue(readGenerationFailure(payload("UNKNOWN_PRIVATE_CODE", raw)).reasons.isEmpty())
        assertTrue(readGenerationFailure(payload("CONTENT_REVIEW_FAILED", JsonPrimitive("UNIT_MISMATCH"))).reasons.isEmpty())
        val forged = result.copy(message = privateText, suggestion = privateText, reasons = result.reasons + privateText)
        assertFalse(generationFailureText(forged).contains(privateText))
        val local = clientGenerationFailure("CLIENT_NETWORK").copy(reasons = listOf("UNIT_MISMATCH"))
        assertFalse(generationFailureText(local).contains("单位"))
    }

    @Test fun httpReasonSurvivesApiAndPlanetErrorReconstruction() = runBlocking {
        val client = createApiHttpClient(MockEngine) { engine { addHandler {
            respond(payload("CONTENT_REVIEW_INVALID", reasons("REVIEW_QUOTE_MISMATCH")).toString(), HttpStatusCode.UnprocessableEntity, headers)
        } } }
        try {
            try { PlanetApi("fixture-account", client).generate(GeneratePlanetInput("飞盘音乐剧")); fail("Must reject") }
            catch (error: ApiException) {
                val result = planetGenerationFailure(error)
                assertEquals(listOf("REVIEW_QUOTE_MISMATCH"), result.reasons)
                assertEquals("review", result.stage)
                assertTrue(generationFailureText(result).contains("逐字对应"))
                assertFalse(error.message!!.contains(privateText))
            }
        } finally { client.close() }
    }

    @Test fun failedPollKeepsSpecificCauseAndDoesNotBecomeAPlanet() = runBlocking {
        var polls = 0
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            if (request.url.encodedPath.endsWith("/generate")) respond("""{"jobId":"reason-job","status":"RUNNING"}""", HttpStatusCode.Accepted, headers)
            else {
                polls++
                respond(JsonObject(payload("INVALID_PLANET", reasons("GRAPH_INVALID", "REFERENCE_INVALID"), "compose") + ("status" to JsonPrimitive("FAILED"))).toString(), HttpStatusCode.OK, headers)
            }
        } } }
        try {
            try { PlanetApi("fixture-account", client).generate(GeneratePlanetInput("多义主题")); fail("Must reject") }
            catch (error: ApiException) {
                assertEquals(1, polls)
                assertEquals(listOf("GRAPH_INVALID", "REFERENCE_INVALID"), error.generationFailure!!.reasons)
                assertTrue(error.message!!.contains("节点或关系无效")); assertTrue(error.message!!.contains("引用未对应"))
                assertFalse(error.message!!.contains(privateText))
            }
        } finally { client.close() }
    }

    @Test fun imageWarningReasonRemainsOutsideSignedDraftAndOriginalImageIsRetained() = runBlocking {
        val json = Json { encodeDefaults = true }
        val draft = PlanetDraft("p", "音乐", title = "已有星球", story = "探索", planetStyleIndex = 0,
            regions = listOf(PlanetRegion("r", "概念", "解释", estimatedMinutes = 5, lesson = "讲义", objectives = listOf("理解"), questions = listOf(PlanetQuestion("q", "题目", listOf("甲", "乙"), 0, "解释")))),
            generatedBy = PlanetGenerator("fixture", "fixture", "2026-11-29T00:00:00Z"), artwork = PlanetArtwork("fallback", "默认图"))
        val raw = JsonObject(json.encodeToJsonElement(PlanetDraft.serializer(), draft).jsonObject + ("futureSignedField" to JsonPrimitive("keep")))
        val client = createApiHttpClient(MockEngine) { engine { addHandler {
            respond(buildJsonObject {
                put("draft", raw); put("draftToken", "fixture-signed")
                putJsonArray("warnings") { add(payload("VISUAL_DESIGN_INVALID", reasons("VISUAL_SUBJECT_UNGROUNDED"), "visual_prepare").getValue("failure")) }
            }.toString(), HttpStatusCode.OK, headers)
        } } }
        val guest = GuestWorkspaces.create(client)
        try {
            val api = PlanetApi(guest.token, client)
            val generated = api.generate(GeneratePlanetInput("音乐"))
            assertEquals(listOf("VISUAL_SUBJECT_UNGROUNDED"), generated.warnings.single().reasons)
            assertTrue(generated.warnings.single().message.contains("实际检索资料"))
            assertEquals(raw, generated.rawDraft)
            val confirmed = api.confirm(generated, "fixture-confirm")
            assertEquals(draft, confirmed.draft)
            assertEquals(raw, guest.learningPlanets.signedPreview(confirmed.id).rawDraft)
            assertFalse(raw.containsKey("warnings")); assertFalse(raw.containsKey("reasons"))
        } finally { GuestWorkspaces.close(guest.token); client.close() }
    }
}
