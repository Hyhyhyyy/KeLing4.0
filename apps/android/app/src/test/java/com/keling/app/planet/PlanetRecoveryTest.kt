package com.keling.app.planet

import com.keling.app.network.*
import io.ktor.client.engine.mock.*
import io.ktor.http.*
import io.ktor.http.content.TextContent
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import kotlinx.serialization.json.*
import org.junit.Assert.*
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class PlanetRecoveryTest {
    private val headers = headersOf(HttpHeaders.ContentType, "application/json")
    private val json = Json { encodeDefaults = true; ignoreUnknownKeys = true }
    private fun report(failure: PlanetReportedFailure = PlanetReportedFailure("RESEARCH_INSUFFICIENT", "research")) = PlanetGenerationReport("report-1", "飞盘", "有基础", "理解战术", "general", 18, failure, "2026-11-30T00:00:00Z", "recorded", PlanetRecoveryInput("团队飞盘", listOf("https://example.org/rules")))
    private fun reportInput() = PlanetGenerationReportInput("request-123", "飞盘", "有基础", "理解战术", "general", 18, PlanetReportedFailure("CLIENT_NETWORK"))
    private suspend fun PlanetViewModel.idle() { withTimeout(3000) { state.first { !it.busy && !it.reportBusy } } }

    @Test fun recoveryValidatesExplicitContextAndUpToThreeWebAnchorsWithoutChangingBaseGoal() {
        assertNull(PlanetRecoveryForm().input())
        val value = PlanetRecoveryForm("  团队飞盘，想学传切  ", "https://example.org/a\n\nhttp://example.org/b").input()!!
        assertEquals("团队飞盘，想学传切", value.clarification); assertEquals(2, value.anchorUrls.size)
        listOf(PlanetRecoveryInput("长".repeat(1201)), PlanetRecoveryInput("", List(4) { "https://example.org" }), PlanetRecoveryInput("", listOf("javascript:alert(1)")), PlanetRecoveryInput("", listOf("https://user:password@example.org"))).forEach {
            try { validatePlanetRecovery(it); fail("Unsafe or oversized recovery must be rejected") } catch (_: IllegalArgumentException) { }
        }
        val input = GeneratePlanetInput("飞盘", "有基础", "理解战术", questionCount = 18, recovery = value)
        assertEquals("理解战术", input.goal); assertEquals(18, input.questionCount)
        val contextOnly = Json.encodeToJsonElement(PlanetRecoveryInput.serializer(), PlanetRecoveryInput("团队飞盘")).jsonObject
        assertEquals(JsonArray(emptyList()), contextOnly["anchorUrls"])
        val anchorsOnly = Json.encodeToJsonElement(PlanetRecoveryInput.serializer(), PlanetRecoveryInput(anchorUrls = listOf("https://example.org"))).jsonObject
        assertEquals("", anchorsOnly["clarification"]!!.jsonPrimitive.content)
        validatePlanetRecovery(PlanetRecoveryInput(anchorUrls = listOf("https://example.org/a#" + "x".repeat(400))))
        validatePlanetRecovery(PlanetRecoveryInput(anchorUrls = listOf("https://example.org/" + "a".repeat(280))))
        try { validatePlanetRecovery(PlanetRecoveryInput(anchorUrls = listOf("https://example.org/" + "a".repeat(282)))); fail("Long normalized URL must not be truncated") }
        catch (e: IllegalArgumentException) { assertTrue(e.message!!.contains("300")) }
        try { validatePlanetRecovery(PlanetRecoveryInput(anchorUrls = listOf("https://example.org/" + "中".repeat(35)))); fail("Count escaped URL length") }
        catch (e: IllegalArgumentException) { assertTrue(e.message!!.contains("300")) }
    }

    @Test fun failureRoutesAndStoredReasonsAreRebuiltFromSafeCodes() {
        assertEquals("网络或检索暂不可用", planetRecoveryRoute(clientGenerationFailure("CLIENT_NETWORK")).title)
        assertEquals("继续搜索", planetRecoveryRoute(generationFailure("RESEARCH_UNAVAILABLE")).action)
        assertEquals("生成内容需要核对", planetRecoveryRoute(generationFailure("CONTENT_REVIEW_INVALID")).title)
        assertEquals("待探索记录", planetRecoveryRoute(generationFailure("RESEARCH_INSUFFICIENT")).title)
        assertEquals("登录后重新尝试", planetRecoveryRoute(generationFailure("AUTH_REQUIRED")).action)
        assertEquals("检查配置后重新尝试", planetRecoveryRoute(generationFailure("NOT_CONFIGURED")).action)
        assertEquals("尚未连接 AI 模型", planetRecoveryRoute(generationFailure("PROVIDER_AUTH")).title)
        assertEquals("待探索记录", planetRecoveryRoute(generationFailure("INVALID_RESPONSE")).title)
        val malicious = PlanetReportedFailure("CONTENT_REVIEW_INVALID", "private-stage", listOf("REVIEW_FORMAT_INVALID", "private token", "REVIEW_FORMAT_INVALID", "QUESTION_DUPLICATED"))
        val safe = PlanetReportedFailure.from(malicious.safe())
        assertNull(safe.stage); assertEquals(listOf("REVIEW_FORMAT_INVALID"), safe.reasons)
        assertEquals("CLIENT_TIMEOUT", PlanetReportedFailure.from(PlanetReportedFailure("CLIENT_TIMEOUT").safe()).code)
    }

    @Test fun recoveryIsSentOnNewGenerationAndActualFailureNeverCreatesPreview() = runBlocking {
        var captured: JsonObject? = null
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertTrue(request.url.encodedPath.endsWith("/generate")); captured = Json.parseToJsonElement((request.body as TextContent).text).jsonObject
            respond("""{"status":"FAILED","code":"RESEARCH_INSUFFICIENT","failure":{"code":"RESEARCH_INSUFFICIENT","stage":"research"}}""", HttpStatusCode.Accepted, headers)
        } } }
        try {
            val input = GeneratePlanetInput("飞盘", "有基础", "理解战术", questionCount = 18, recovery = report().recovery)
            try { PlanetApi("account", client).generate(input); fail("No preview was generated") } catch (e: ApiException) { assertEquals("RESEARCH_INSUFFICIENT", e.code) }
            assertEquals("飞盘", captured!!["subject"]!!.jsonPrimitive.content)
            assertEquals(18, captured!!["questionCount"]!!.jsonPrimitive.int)
            assertEquals("团队飞盘", captured!!["recovery"]!!.jsonObject["clarification"]!!.jsonPrimitive.content)
        } finally { client.close() }
    }

    @Test fun guestReportsUseStableSessionOnlyKeyAndClearOnGuestExit() = runBlocking {
        val seen = mutableListOf<String>()
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertNull(request.headers[HttpHeaders.Authorization]); seen += request.headers["X-Planet-Report-Key"]!!
            respond("{\"reports\":[]}", HttpStatusCode.OK, headers)
        } } }
        val first = GuestWorkspaces.create(client); val second = GuestWorkspaces.create(client)
        try {
            PlanetApi(first.token, client).generationReports(); PlanetApi(first.token, client).generationReports(); PlanetApi(second.token, client).generationReports()
            assertTrue(seen.all { it.matches(Regex("[0-9a-f]{32}")) }); assertEquals(seen[0], seen[1]); assertNotEquals(seen[0], seen[2])
            GuestWorkspaces.close(first.token)
            try { PlanetApi(first.token, client).generationReports(); fail("Closed guest must not query a report") } catch (e: ApiException) { assertEquals(410, e.statusCode) }
            assertEquals(3, seen.size)
        } finally { GuestWorkspaces.close(first.token); GuestWorkspaces.close(second.token); client.close() }
    }

    @Test fun accountReportUsesJwtOnlyAndRejectsUnconfirmedResponse() = runBlocking {
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertEquals("Bearer account", request.headers[HttpHeaders.Authorization]); assertNull(request.headers["X-Planet-Report-Key"])
            val body = Json.parseToJsonElement((request.body as TextContent).text).jsonObject
            assertEquals("CLIENT_NETWORK", body["failure"]!!.jsonObject["code"]!!.jsonPrimitive.content)
            assertFalse(body.containsKey("credentials")); assertFalse(body.containsKey("draft"))
            respond(json.encodeToString(PlanetGenerationReportEnvelope.serializer(), PlanetGenerationReportEnvelope(report().copy(status = "pending"))), HttpStatusCode.OK, headers)
        } } }
        try { try { PlanetApi("account", client).recordGenerationReport(reportInput()); fail("Not recorded") } catch (_: IllegalArgumentException) {} } finally { client.close() }
    }

    @Test fun failedReportRetainsFormAndFailureThenRetriesSameReceiptOnlyConfirmedReportEntersPendingList() = runBlocking {
        Dispatchers.setMain(Dispatchers.Unconfined)
        var posts = 0; val receipts = mutableListOf<String>(); val generatedInputs = mutableListOf<JsonObject>()
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            val path = request.url.encodedPath
            when {
                path.endsWith("/creations") && request.method == HttpMethod.Post -> {
                    generatedInputs += Json.parseToJsonElement((request.body as TextContent).text).jsonObject
                    respond("""{"status":"FAILED","code":"RESEARCH_INSUFFICIENT"}""", HttpStatusCode.UnprocessableEntity, headers)
                }
                path.endsWith("/generation-reports") && request.method == HttpMethod.Post -> {
                    posts++; receipts += Json.parseToJsonElement((request.body as TextContent).text).jsonObject["clientRequestId"]!!.jsonPrimitive.content
                    if (posts == 1) respond("{}", HttpStatusCode.ServiceUnavailable, headers)
                    else respond(json.encodeToString(PlanetGenerationReportEnvelope.serializer(), PlanetGenerationReportEnvelope(report())), HttpStatusCode.OK, headers)
                }
                path.endsWith("/generation-reports") -> respond("{\"reports\":[]}", HttpStatusCode.OK, headers)
                path.endsWith("/catalog") -> respond("{\"providers\":[]}", HttpStatusCode.OK, headers)
                else -> respond("{\"planets\":[]}", HttpStatusCode.OK, headers)
            }
        } } }
        val vm = PlanetViewModel("account", PlanetApi("account", client))
        try {
            vm.idle(); vm.generate("飞盘", "有基础", "理解战术", false, "public", "model", "general", 18, false); vm.idle()
            vm.editRecovery(PlanetRecoveryForm("团队飞盘", "https://example.org/rules"))
            vm.recordFailedGeneration(); vm.idle()
            assertNull(vm.state.value.recordedReport); assertTrue(vm.state.value.reports.isEmpty()); assertNotNull(vm.state.value.reportError)
            assertEquals("RESEARCH_INSUFFICIENT", vm.state.value.generationFailure!!.code); assertEquals("团队飞盘", vm.state.value.recoveryForm.clarification)
            vm.recordFailedGeneration(); vm.idle()
            assertEquals(receipts[0], receipts[1]); assertEquals(1, vm.state.value.reports.size)
            assertEquals("recorded", vm.state.value.recordedReport!!.status); assertTrue(vm.state.value.planets.isEmpty()); assertNull(vm.state.value.generated)
            vm.retryGeneration(providerId = "changed-provider", model = "changed-model"); vm.idle()
            assertEquals(2, generatedInputs.size); assertEquals(generatedInputs[0]["goal"], generatedInputs[1]["goal"])
            assertEquals(18, generatedInputs[1]["questionCount"]!!.jsonPrimitive.int); assertFalse(generatedInputs[1]["generateArtwork"]!!.jsonPrimitive.boolean)
            assertEquals("团队飞盘", generatedInputs[1]["recovery"]!!.jsonObject["clarification"]!!.jsonPrimitive.content)
            assertEquals("changed-provider", generatedInputs[1]["providerId"]!!.jsonPrimitive.content)
            assertEquals("changed-model", generatedInputs[1]["model"]!!.jsonPrimitive.content)
            assertNull(vm.state.value.recordedReport)
            vm.restoreReport(report())
            assertEquals("飞盘", vm.state.value.formRestore!!.attempt.subject); assertNull(vm.state.value.generationFailure)
            assertEquals(2, generatedInputs.size); assertTrue(vm.state.value.planets.isEmpty())
            vm.generate("飞盘", "有基础", "理解战术", true, "", "", "general", 18); vm.idle()
            assertEquals("NOT_CONFIGURED", vm.state.value.generationFailure!!.code)
            assertEquals(2, generatedInputs.size)
        } finally { vm.shutdown(); client.close(); Dispatchers.resetMain() }
    }
}
