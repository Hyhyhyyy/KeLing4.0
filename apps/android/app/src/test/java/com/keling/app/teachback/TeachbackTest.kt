package com.keling.app.teachback

import com.keling.app.network.*
import com.keling.app.planet.*
import io.ktor.client.engine.mock.*
import io.ktor.http.*
import io.ktor.http.content.TextContent
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.first
import kotlinx.serialization.json.*
import org.junit.Assert.*
import org.junit.Test

class TeachbackTest {
    private val stamp = "2026-11-29T00:00:00Z"
    private val json = Json { encodeDefaults = true; ignoreUnknownKeys = true }
    private val headers = headersOf(HttpHeaders.ContentType, "application/json")
    private fun planet() = PlanetRecord("planet", "course", PlanetDraft("draft", "数学", title = "分数星球", story = "探索", planetStyleIndex = 0,
        regions = listOf(PlanetRegion("region", "等分", "等分概念", estimatedMinutes = 10, lesson = "分数的每份必须相等。", objectives = listOf("解释等分"), questions = listOf(PlanetQuestion("q", "哪种是等分", listOf("等量", "不等量"), 0, "ANSWER_SECRET")))), generatedBy = PlanetGenerator("public", "model", stamp)), progress = PlanetProgress(mapOf("q" to PlanetAnswer(0, true, 1, stamp)), listOf("region")), createdAt = stamp, updatedAt = stamp)
    private fun session(id: String = "session", phase: String = "explain", version: Int = 1) = TeachbackSession(id, "planet", "region", "数学", "等分", version, 1, phase, "READY", "CURRENT", TeachbackSource("fingerprint", stamp, "分数的每份必须相等。", listOf("解释等分"), listOf(PlanetSource("s1", "等分资料", "https://example.org/fraction", "每份相等"))), emptyList(), stamp, stamp, 3)
    private fun assistant(review: Boolean = false) = TeachbackAssistant("我理解到，每份需要相等。", "如果两块大小不同，还能各说是一半吗？", "boundary", listOf("s1"), listOf(TeachbackEvidence("student", "turn1", "每份相等")),
        if (review) TeachbackReview(listOf(TeachbackObservation("讲到了等分", listOf(TeachbackEvidence("student", "turn1", "每份相等")))), listOf(TeachbackObservation("仍需说明单位整体", listOf(TeachbackEvidence("lesson", "lesson", "每份相等")))), emptyList(), "用不同整体再解释一次") else null)
    private suspend fun awaitIdle(vm: TeachbackViewModel) { withTimeout(5000) { vm.state.first { !it.busy } } }

    @Test fun responseContractKeepsActualEvidenceUsedNotesAndReviewWithoutMasteryFields() {
        val s = session(phase = "review").copy(turns = listOf(TeachbackTurn("turn1", "request", 1, "transfer", "每份相等", true, "SUCCEEDED", assistant(true), createdAt = stamp)))
        val raw = json.encodeToString(TeachbackEnvelope.serializer(), TeachbackEnvelope(s))
        val decoded = json.decodeFromString(TeachbackEnvelope.serializer(), raw).session
        assertEquals(s, decoded)
        assertEquals("仍需说明单位整体", decoded.turns.single().assistant!!.review!!.needsClarification.single().text)
        assertFalse(raw.contains("mastery")); assertFalse(raw.contains("score")); assertTrue(decoded.turns.single().usedNotes)
    }

    @Test fun accountApiUsesIndependentRoutesVersionsAndNeverPostsPracticeRecords() = runBlocking {
        val seen = mutableListOf<String>()
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertEquals("Bearer account", request.headers[HttpHeaders.Authorization])
            assertNull(request.headers["X-Teachback-Token"])
            assertTrue(request.url.encodedPath.contains("/teachback/sessions")); seen += request.url.encodedPath
            if (request.method == HttpMethod.Get && request.url.encodedPath.endsWith("/sessions")) {
                assertEquals("planet", request.url.parameters["planetId"]); assertEquals("region", request.url.parameters["regionId"])
                respond(json.encodeToString(TeachbackList.serializer(), TeachbackList(listOf(session()))), HttpStatusCode.OK, headers)
            } else {
                if (request.method == HttpMethod.Post) {
                    val body = Json.parseToJsonElement((request.body as TextContent).text).jsonObject
                    assertFalse(body.containsKey("draft")); assertFalse(body.containsKey("progress")); assertFalse(body.containsKey("answers"))
                    if (request.url.encodedPath.endsWith("/turns")) { assertEquals(7, body.getValue("expectedVersion").jsonPrimitive.int); assertEquals(false, body.getValue("usedNotes").jsonPrimitive.boolean); assertEquals("我的实际讲解", body.getValue("text").jsonPrimitive.content) }
                }
                respond(json.encodeToString(TeachbackEnvelope.serializer(), TeachbackEnvelope(session())), if (request.url.encodedPath.endsWith("/turns")) HttpStatusCode.Accepted else HttpStatusCode.OK, headers)
            }
        } } }
        try {
            val api = TeachbackApi("account", client, "https://example.org/api")
            assertEquals(1, api.list("planet", "region").size)
            api.start(planet(), "region", "create"); api.get("session")
            api.send("session", TeachbackTurnInput("turn", 7, "我的实际讲解", false))
            api.cancel("session", TeachbackActionInput("cancel", 8)); api.repeat("session", TeachbackActionInput("repeat", 9))
            assertEquals(6, seen.size)
            assertTrue(runCatching { api.get("../elsewhere") }.isFailure)
        } finally { client.close() }
    }

    @Test fun guestSignedSnapshotRetainsUnknownFieldsAndSessionCredentialStaysSeparate() = runBlocking {
        val draft = planet().draft
        val raw = JsonObject(json.encodeToJsonElement(PlanetDraft.serializer(), draft).jsonObject + ("futureField" to JsonPrimitive("preserve")))
        var calls = 0
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            calls++; assertNull(request.headers[HttpHeaders.Authorization])
            if (request.method == HttpMethod.Post && request.url.encodedPath.endsWith("/sessions")) {
                val body = Json.parseToJsonElement((request.body as TextContent).text).jsonObject
                assertFalse(body.containsKey("planetId")); assertEquals(raw, body.getValue("preview").jsonObject["draft"])
                assertEquals("signed-token", body.getValue("preview").jsonObject.getValue("draftToken").jsonPrimitive.content)
                respond(json.encodeToString(TeachbackEnvelope.serializer(), TeachbackEnvelope(session(), "session-secret")), HttpStatusCode.OK, headers)
            } else {
                assertTrue(request.url.encodedPath.endsWith("/sessions/session")); assertEquals("session-secret", request.headers["X-Teachback-Token"])
                respond(json.encodeToString(TeachbackEnvelope.serializer(), TeachbackEnvelope(session().copy(sourceStatus = "SNAPSHOT"))), HttpStatusCode.OK, headers)
            }
        } } }
        val workspace = GuestWorkspaces.create(client)
        try {
            val original = PlanetApi(workspace.token, client).confirm(GeneratedPlanet(draft, "signed-token", raw), "confirm")
            val api = TeachbackApi(workspace.token, client, "https://example.org/api")
            assertTrue(api.list(original.id, "region").isEmpty())
            api.start(original, "region", "create"); assertEquals("SNAPSHOT", api.list(original.id, "region").single().sourceStatus)
            assertEquals(original, workspace.learningPlanets.get(original.id)); assertEquals(2, calls)
            assertFalse(TeachbackEnvelope(session(), "session-secret").toString().contains("session-secret"))
            api.close(); assertTrue(api.list(original.id, "region").isEmpty())
        } finally { GuestWorkspaces.close(workspace.token); client.close() }
    }

    @Test fun guestNodeChangesMakeExistingTeachingReadOnlyWithoutTouchingPractice() = runBlocking {
        lateinit var current: TeachbackSession
        var posts = 0
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertNull(request.headers[HttpHeaders.Authorization])
            if (request.method == HttpMethod.Post) {
                posts++; assertTrue(request.url.encodedPath.endsWith("/sessions"))
                val body = Json.parseToJsonElement((request.body as TextContent).text).jsonObject
                assertTrue(body.containsKey("preview")); assertTrue(body.containsKey("node")); assertFalse(body.containsKey("nodeId")); assertFalse(body.containsKey("answers"))
            }
            respond(json.encodeToString(TeachbackEnvelope.serializer(), TeachbackEnvelope(current, "fixture-token")), HttpStatusCode.OK, headers)
        } } }
        val workspace = GuestWorkspaces.create(client)
        try {
            val original = PlanetApi(workspace.token, client).confirm(GeneratedPlanet(planet().draft,"signed-token"),"confirm")
            val node = workspace.courseMastery(original.courseId).nodes.first()
            current = session().copy(courseId=original.courseId,nodeId=node.id,sourceStatus="SNAPSHOT",source=session().source.copy(node=TeachbackNodeSource(node.id,node.name,node.description,node.parentIds,original.courseId,node.fingerprint)))
            val api = TeachbackApi(workspace.token,client,"https://fixture.test/api")
            assertEquals("SNAPSHOT",api.startNode(original.courseId,node.content(),original,"region","start-node").sourceStatus)
            workspace.saveGraphNode(original.courseId,node.id,com.keling.app.graph.GraphNodeInput(node.name,"修改后的知识点",node.parentIds,3,1f))
            assertEquals("STALE",api.get(current.id).sourceStatus)
            try { api.send(current.id,TeachbackTurnInput("turn",1,"继续讲解",false));fail() } catch(e:ApiException) {assertEquals("TEACHBACK_STALE_SOURCE",e.code)}
            try { api.repeat(current.id,TeachbackActionInput("round",1));fail() } catch(e:ApiException) {assertEquals("TEACHBACK_STALE_SOURCE",e.code)}
            assertEquals(1,posts);assertEquals(original,workspace.learningPlanets.get(original.id));assertEquals(0,workspace.courseMastery(original.courseId).mastered)
        } finally {GuestWorkspaces.close(workspace.token);client.close()}
    }

    private inner class FakeService : TeachbackService {
        var value = session()
        var submitted = mutableListOf<TeachbackTurnInput>()
        var sendFailure: Exception? = null
        var sendWait: CompletableDeferred<Unit>? = null
        var getFailures = 0
        var getWait: CompletableDeferred<Unit>? = null
        var failTurn = false
        var stayRunning = false
        var cancelled = false
        override suspend fun list(planetId: String, regionId: String) = listOf(value)
        override suspend fun start(planet: PlanetRecord, regionId: String, requestId: String) = value
        override suspend fun get(id: String): TeachbackSession {
            if (getFailures > 0) { getFailures--; throw java.io.IOException("temporary disconnect") }
            getWait?.await()
            if (value.status == "RUNNING" && !stayRunning) {
                val last = value.turns.last()
                value = value.copy(version = value.version + 1, status = "READY", phase = if (failTurn) value.phase else when (value.phase) { "explain" -> "clarify"; "clarify" -> "transfer"; else -> "review" }, turns = value.turns.dropLast(1) + last.copy(status = if (failTurn) "FAILED" else "SUCCEEDED", assistant = if (failTurn) null else assistant(last.phase == "transfer"), error = if (failTurn) TeachbackError("FAILED", "模型暂未回应") else null))
            }
            return value
        }
        override suspend fun send(id: String, input: TeachbackTurnInput): TeachbackSession {
            sendWait?.await()
            submitted += input; sendFailure?.let { throw it }
            value = value.copy(version = value.version + 1, status = "RUNNING", turns = value.turns + TeachbackTurn("turn${submitted.size}", input.clientRequestId, value.round, value.phase, input.text, input.usedNotes, "RUNNING", createdAt = stamp))
            return value
        }
        override suspend fun cancel(id: String, input: TeachbackActionInput): TeachbackSession { cancelled = true; value = value.copy(version = value.version + 1, status = "READY", turns = value.turns.map { if (it.status == "RUNNING") it.copy(status = "CANCELLED") else it }); return value }
        override suspend fun repeat(id: String, input: TeachbackActionInput): TeachbackSession { value = value.copy(version = value.version + 1, round = value.round + 1, phase = "explain"); return value }
    }

    @Test fun teachingFlowPreservesPracticeAndRecordsExplainClarifyTransferThenSeparateReview() = runBlocking {
        val original = planet(); val api = FakeService(); val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(original, "region"); awaitIdle(vm)
            vm.edit("等分就是每份相等"); vm.markNotesViewed(); vm.setUsedNotes(false)
            assertTrue(vm.state.value.draft.usedNotes)
            vm.send(); awaitIdle(vm); assertEquals("clarify", vm.state.value.current!!.phase); assertEquals("", vm.state.value.draft.text)
            vm.edit("大小不同不能各叫一半"); vm.send(); awaitIdle(vm)
            assertEquals("transfer", vm.state.value.current!!.phase)
            vm.edit("先纠正复述，再解释新的整体"); vm.send(); awaitIdle(vm)
            val review = vm.state.value.current!!
            assertEquals("review", review.phase); assertEquals(3, review.turns.size); assertTrue(teachbackCanRepeat(review))
            assertEquals(listOf(true, false, false), api.submitted.map { it.usedNotes })
            assertEquals(planet(), original)
            assertFalse(review.turns.last().assistant!!.review!!.needsClarification.isEmpty())
            vm.repeat(); awaitIdle(vm); assertEquals(2, vm.state.value.current!!.round); assertEquals(3, vm.state.value.current!!.turns.size)
        } finally { vm.close() }
    }

    @Test fun failedTurnAndRetryKeepOriginalTextPhaseAndUseNewReceipt() = runBlocking {
        val api = FakeService().apply { failTurn = true }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("我原来的讲解"); vm.send(); awaitIdle(vm)
            assertEquals("explain", vm.state.value.current!!.phase); assertEquals("我原来的讲解", vm.state.value.draft.text)
            assertEquals("FAILED", vm.state.value.current!!.turns.single().status)
            api.failTurn = false; vm.edit("补充后的讲解"); vm.send(); awaitIdle(vm)
            assertEquals("clarify", vm.state.value.current!!.phase)
            assertNotEquals(api.submitted[0].clientRequestId, api.submitted[1].clientRequestId)
            assertEquals("我原来的讲解", vm.state.value.current!!.turns.first().studentText)
        } finally { vm.close() }
    }

    @Test fun ambiguousTransportRetryUsesSameReceiptAndDoesNotEraseEditedDraft() = runBlocking {
        val api = FakeService().apply { sendFailure = IllegalStateException("offline") }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("首次讲解"); vm.send(); awaitIdle(vm)
            assertEquals("首次讲解", vm.state.value.draft.text); assertNotNull(vm.state.value.error)
            api.sendFailure = null; vm.edit("离线时补充的讲解"); vm.send(); awaitIdle(vm)
            assertEquals(api.submitted[0], api.submitted[1]); assertEquals("离线时补充的讲解", vm.state.value.draft.text)
        } finally { vm.close() }
    }

    @Test fun viewingNotesWhileResponseIsPendingMarksNextExplanation() = runBlocking {
        val gate = CompletableDeferred<Unit>(); val api = FakeService().apply { getWait = gate }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("未参考时的讲解"); vm.send()
            withTimeout(5000) { vm.state.first { it.current?.status == "RUNNING" } }
            vm.markNotesViewed(); gate.complete(Unit); awaitIdle(vm)
            assertFalse(api.submitted.single().usedNotes); assertTrue(vm.state.value.draft.usedNotes); assertTrue(vm.state.value.draft.notesViewed)
        } finally { vm.close() }
    }

    @Test fun explicitCancelKeepsStudentTextAndDoesNotAdvancePhase() = runBlocking {
        val api = FakeService().apply { stayRunning = true }; val vm = TeachbackViewModel(api, this, 5)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("取消也保留这段话"); vm.send()
            withTimeout(5000) { vm.state.first { it.current?.status == "RUNNING" } }
            vm.cancel(); awaitIdle(vm)
            assertTrue(api.cancelled); assertEquals("explain", vm.state.value.current!!.phase)
            assertEquals("CANCELLED", vm.state.value.current!!.turns.single().status); assertEquals("取消也保留这段话", vm.state.value.draft.text)
        } finally { vm.close() }
    }

    @Test fun stalledSubmissionHasDeadlineAndKeepsDraft() = runBlocking {
        val api = FakeService().apply { sendWait = CompletableDeferred() }
        val vm = TeachbackViewModel(api, this, 1, 100)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("不能丢失的讲解"); vm.send(); awaitIdle(vm)
            assertNotNull(vm.state.value.error); assertEquals("不能丢失的讲解", vm.state.value.draft.text)
            assertFalse(vm.state.value.busy); assertFalse(api.cancelled)
        } finally { vm.close() }
    }

    @Test fun transientPollingDisconnectRecoversWithoutResubmitting() = runBlocking {
        val api = FakeService().apply { getFailures = 2 }
        val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("每份相等"); vm.send(); awaitIdle(vm)
            assertNull(vm.state.value.error); assertEquals("SUCCEEDED", vm.state.value.current!!.turns.single().status)
            assertEquals(1, api.submitted.size)
        } finally { vm.close() }
    }

    @Test fun pollTimeoutDoesNotCancelServerAndRefreshCanResume() = runBlocking {
        val api = FakeService().apply { stayRunning = true }; val vm = TeachbackViewModel(api, this, 1, 25)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("等待中的讲解"); vm.send(); awaitIdle(vm)
            assertFalse(api.cancelled); assertEquals("RUNNING", vm.state.value.current!!.status); assertNotNull(vm.state.value.error)
            api.stayRunning = false; vm.refresh(); awaitIdle(vm)
            assertEquals("clarify", vm.state.value.current!!.phase); assertNull(vm.state.value.error)
        } finally { vm.close() }
    }

    @Test fun staleSnapshotAndRoundLimitNeverSubmitOrPromoteMastery() = runBlocking {
        val api = FakeService().apply { value = value.copy(sourceStatus = "STALE") }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("旧资料的讲解"); vm.send(); assertTrue(api.submitted.isEmpty())
            assertFalse(teachbackCanSend(api.value)); assertFalse(teachbackCanRepeat(api.value.copy(phase = "review")))
            assertTrue(teachbackCanSend(api.value.copy(sourceStatus = "SNAPSHOT")))
            assertFalse(teachbackCanRepeat(session(phase = "review").copy(round = 3)))
        } finally { vm.close() }
    }

    @Test fun leavingTeachingStopsLocalPollingWithoutCancellingAndReentryRestoresResult() = runBlocking {
        val api = FakeService().apply { stayRunning = true }; val vm = TeachbackViewModel(api, this, 5)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("离开页面前的讲解"); vm.send()
            withTimeout(5000) { vm.state.first { it.current?.status == "RUNNING" } }
            vm.pause(); assertFalse(vm.state.value.busy); assertFalse(api.cancelled)
            assertEquals("离开页面前的讲解", vm.state.value.draft.text)
            api.stayRunning = false; vm.open(planet(), "region"); awaitIdle(vm)
            assertEquals("clarify", vm.state.value.current!!.phase); assertEquals("离开页面前的讲解", vm.state.value.current!!.turns.single().studentText)
        } finally { vm.close() }
    }

    @Test fun definiteVersionConflictRefreshesArchiveAndAllowsRevisedSubmission() = runBlocking {
        val api = FakeService().apply { sendFailure = ApiException(409, "档案已有更新") }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); awaitIdle(vm); vm.edit("初次讲解"); vm.send(); awaitIdle(vm)
            assertNotNull(vm.state.value.error); assertEquals("初次讲解", vm.state.value.draft.text)
            api.sendFailure = null; vm.edit("修改后的新讲解"); vm.send(); awaitIdle(vm)
            assertNotEquals(api.submitted[0].clientRequestId, api.submitted[1].clientRequestId)
            assertEquals("修改后的新讲解", api.submitted[1].text)
        } finally { vm.close() }
    }

    @Test fun evidenceDisclosureMarksNotesOnlyWhenLessonOrSourceIsActuallyViewed() = runBlocking {
        val api = FakeService(); val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); awaitIdle(vm)
            vm.viewEvidence(listOf(TeachbackEvidence("student", "turn", "我的原话")))
            assertFalse(vm.state.value.draft.usedNotes); assertFalse(vm.state.value.draft.notesViewed)
            vm.viewEvidence(listOf(TeachbackEvidence("student", "turn", "我的原话"), TeachbackEvidence("lesson", "lesson", "讲义片段")))
            vm.setUsedNotes(false); assertTrue(vm.state.value.draft.usedNotes)
            vm.edit("查看依据后的补充"); vm.send(); awaitIdle(vm); assertTrue(api.submitted.single().usedNotes)
            assertFalse(vm.state.value.draft.usedNotes)
            vm.viewEvidence(listOf(TeachbackEvidence("source", "s1", "来源片段")))
            assertTrue(vm.state.value.draft.usedNotes); assertTrue(vm.state.value.draft.notesViewed)
        } finally { vm.close() }
    }
}
