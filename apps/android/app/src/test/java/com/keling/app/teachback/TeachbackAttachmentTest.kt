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

class TeachbackAttachmentTest {
    private val stamp = "2026-11-30T00:00:00Z"
    private val caps = TeachbackAttachmentCapabilities(listOf("TEXT", "MARKDOWN", "PDF"))
    private val json = Json { encodeDefaults = true; ignoreUnknownKeys = true }
    private fun attachment(content: String = "分成大小相等的两份。", status: String = "READY", sessionId: String = "session") = TeachbackAttachment("file", sessionId, "等分.txt", "TEXT", status, "file-hash", 42,
        listOf(TeachbackAttachmentSpan("span", 1, null, 0, content.length, "span-hash")), emptyList(), stamp, content, "content-hash", "text-v1", "text")
    private fun session(id: String = "session") = TeachbackSession(id, "planet", "region", "数学", "等分", 1, 1, "explain", "READY", "CURRENT", TeachbackSource("fingerprint", stamp, "等分概念", emptyList(), emptyList()), emptyList(), stamp, stamp, 3)
    private fun planet() = PlanetRecord("planet", "course", PlanetDraft("planet", "数学", title = "分数", story = "探索", planetStyleIndex = 0, regions = listOf(PlanetRegion("region", "等分", "概念", estimatedMinutes = 5, lesson = "等分", objectives = emptyList(), questions = emptyList())), generatedBy = PlanetGenerator("test", "test", stamp)), createdAt = stamp, updatedAt = stamp)
    private suspend fun idle(vm: TeachbackViewModel) { withTimeout(5000) { vm.state.first { !it.busy && !it.capabilitiesLoading } } }
    private suspend fun filesIdle(vm: TeachbackViewModel) { withTimeout(5000) { vm.state.first { it.draft.attachments.isNotEmpty() && it.draft.attachments.none { f -> f.loading } } } }

    @Test fun pickerHonorsCapabilitiesBytesStrictUtf8AndRedactsBody() {
        val text = teachbackAttachmentInput("笔记.MD", "text/plain", "# 等分\n😀".toByteArray(), caps)
        assertEquals("MARKDOWN", text.format); assertNotNull(text.text); assertNull(text.base64); assertFalse(text.toString().contains("等分"))
        assertTrue(runCatching { teachbackAttachmentInput("照片.png", "image/png", byteArrayOf(1), caps) }.isFailure)
        assertTrue(runCatching { teachbackAttachmentInput("坏.txt", "text/plain", byteArrayOf(0xC3.toByte(), 0x28), caps) }.isFailure)
        assertTrue(runCatching { teachbackAttachmentInput("空.txt", null, byteArrayOf(), caps) }.isFailure)
        assertTrue(runCatching { teachbackAttachmentInput("大.pdf", null, ByteArray(524289), caps) }.isFailure)
        val binary = teachbackAttachmentInput("字.pdf", "application/pdf", "%PDF".toByteArray(), caps)
        assertNull(binary.text); assertEquals("JVBERg==", binary.base64)
    }

    @Test fun selectionsRequireReadyExplicitOwnedSpansAndCountUtf16AcrossFiles() {
        val base = TeachbackDraftAttachment("local", "等分.txt", attachment = attachment("😀".repeat(3000)), spanIds = listOf("span"))
        assertEquals(6000, teachbackSelectedChars(listOf(base)))
        assertNotNull(teachbackAttachmentSelections(listOf(base)))
        assertNull(teachbackAttachmentSelections(listOf(base), 5999))
        assertNull(teachbackAttachmentSelections(listOf(base.copy(spanIds = emptyList()))))
        assertNull(teachbackAttachmentSelections(listOf(base.copy(spanIds = listOf("missing")))))
        assertNull(teachbackAttachmentSelections(listOf(base.copy(spanIds = listOf("span", "span")))))
        assertNull(teachbackAttachmentSelections(listOf(base.copy(attachment = attachment(status = "PARSING")))))
        assertNull(teachbackAttachmentSelections(listOf(base.copy(loading = true))))
        assertNull(teachbackAttachmentSelections(List(4) { base.copy(attachment = attachment("字")) }))
        assertNull(attachment().spanText(TeachbackAttachmentSpan("bad", 1, null, -1, 999, "hash")))
        assertEquals(emptyList<TeachbackAttachmentSelection>(), teachbackAttachmentSelections(emptyList()))
    }

    @Test fun oldTurnsRemainReadableAndNewArchivesFreezeTextPageAndSeparateEvidence() {
        val old = """{"id":"turn","requestId":"request","round":1,"phase":"explain","studentText":"我来解释","usedNotes":false,"status":"SUCCEEDED","createdAt":"$stamp"}"""
        assertTrue(json.decodeFromString(TeachbackTurn.serializer(), old).attachments.isEmpty())
        val snapshot = TeachbackAttachmentSnapshot("file", "讲义.pdf", "PDF", "file-hash", "text-hash", "pdf-v1", "text", listOf(TeachbackAttachmentSnapshotSpan("span", 2, "每份相等", "span-hash")), listOf("仅读取可提取文字"))
        val turn = json.decodeFromString(TeachbackTurn.serializer(), old).copy(attachments = listOf(snapshot), usedNotes = true)
        assertEquals(turn, json.decodeFromString(TeachbackTurn.serializer(), json.encodeToString(TeachbackTurn.serializer(), turn)))
        assertEquals("我来解释", turn.studentText); assertEquals(2, turn.attachments.single().spans.single().page)
    }

    @Test fun accountApiUsesAttachmentRoutesWithAuthAndSendsSelectionWithoutFileBodyInTurn() = runBlocking {
        val seen = mutableListOf<String>(); val responseHeaders = headersOf(HttpHeaders.ContentType, "application/json")
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertEquals("Bearer account", request.headers[HttpHeaders.Authorization]); seen += request.url.encodedPath
            val body = when {
                request.url.encodedPath.endsWith("/attachment-capabilities") -> json.encodeToString(TeachbackAttachmentCapabilities.serializer(), caps)
                request.url.encodedPath.endsWith("/turns") -> {
                    val input = Json.parseToJsonElement((request.body as TextContent).text).jsonObject
                    assertEquals("我的讲解", input.getValue("text").jsonPrimitive.content)
                    assertEquals("content-hash", input.getValue("attachments").jsonArray.single().jsonObject.getValue("contentHash").jsonPrimitive.content)
                    assertFalse(input.toString().contains("base64")); assertFalse(input.toString().contains("分成大小"))
                    json.encodeToString(TeachbackEnvelope.serializer(), TeachbackEnvelope(session()))
                }
                request.method == HttpMethod.Get && request.url.encodedPath.endsWith("/attachments") -> json.encodeToString(TeachbackAttachmentList.serializer(), TeachbackAttachmentList(listOf(attachment())))
                else -> json.encodeToString(TeachbackAttachmentResponse.serializer(), TeachbackAttachmentResponse(attachment()))
            }
            respond(body, if(request.method == HttpMethod.Post) HttpStatusCode.Accepted else HttpStatusCode.OK, responseHeaders)
        } } }
        try {
            val api = TeachbackApi("account", client, "https://fixture.test/api")
            assertEquals(caps, api.attachmentCapabilities())
            api.addAttachment("session", teachbackAttachmentInput("等分.txt", null, "等分".toByteArray(), caps))
            assertNotNull(api.attachment("session", "file").content); assertEquals(1, api.attachments("session").size)
            api.cancelAttachment("session", "file")
            api.send("session", TeachbackTurnInput("turn", 1, "我的讲解", true, listOf(TeachbackAttachmentSelection("file", "content-hash", listOf("span")))))
            assertEquals(6, seen.size); assertTrue(runCatching { api.attachment("session", "../escape") }.isFailure)
        } finally { client.close() }
    }

    @Test fun guestAttachmentsUseOnlyTheirSessionCredentialAndDoNotRewritePlanet() = runBlocking {
        var attachmentRequests = 0
        val responseHeaders = headersOf(HttpHeaders.ContentType, "application/json")
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertNull(request.headers[HttpHeaders.Authorization])
            val body = when {
                request.url.encodedPath.endsWith("/sessions") -> json.encodeToString(TeachbackEnvelope.serializer(), TeachbackEnvelope(session(), "session-private"))
                request.url.encodedPath.endsWith("/attachment-capabilities") -> { assertNull(request.headers["X-Teachback-Token"]); json.encodeToString(TeachbackAttachmentCapabilities.serializer(), caps) }
                else -> { attachmentRequests++; assertEquals("session-private", request.headers["X-Teachback-Token"]); json.encodeToString(TeachbackAttachmentResponse.serializer(), TeachbackAttachmentResponse(attachment())) }
            }
            respond(body, HttpStatusCode.OK, responseHeaders)
        } } }
        val guest = GuestWorkspaces.create(client)
        try {
            val original = PlanetApi(guest.token, client).confirm(GeneratedPlanet(planet().draft, "signed"), "confirm")
            val api = TeachbackApi(guest.token, client, "https://fixture.test/api")
            api.start(original, "region", "start"); api.attachmentCapabilities()
            api.addAttachment("session", teachbackAttachmentInput("笔记.txt", null, "内容".toByteArray(), caps))
            api.attachment("session", "file"); api.cancelAttachment("session", "file")
            assertEquals(3, attachmentRequests); assertEquals(original, guest.learningPlanets.get(original.id))
            assertTrue(runCatching { api.attachment("foreign", "file") }.isFailure)
        } finally { GuestWorkspaces.close(guest.token); client.close() }
    }

    private inner class Service : TeachbackService {
        var current = session(); var file = attachment(); var failure: Exception? = null
        var parseGate: CompletableDeferred<Unit>? = null
        val inputs = mutableListOf<TeachbackAttachmentInput>(); val turns = mutableListOf<TeachbackTurnInput>()
        var gets = 0; var cancelled = false
        override suspend fun list(planetId: String, regionId: String) = listOf(current)
        override suspend fun start(planet: PlanetRecord, regionId: String, requestId: String) = current
        override suspend fun get(id: String) = current
        override suspend fun send(id: String, input: TeachbackTurnInput): TeachbackSession {
            turns += input
            current = current.copy(version = current.version + 1, phase = "clarify", turns = current.turns + TeachbackTurn("turn", input.clientRequestId, 1, "explain", input.text, input.usedNotes, "SUCCEEDED", createdAt = stamp))
            return current
        }
        override suspend fun cancel(id: String, input: TeachbackActionInput) = current
        override suspend fun repeat(id: String, input: TeachbackActionInput) = current
        override suspend fun attachmentCapabilities() = caps
        override suspend fun addAttachment(id: String, input: TeachbackAttachmentInput): TeachbackAttachment { inputs += input; failure?.let { throw it }; return file.copy(sessionId = id) }
        override suspend fun attachment(id: String, attachmentId: String): TeachbackAttachment { gets++; parseGate?.await(); return file.copy(sessionId = id) }
        override suspend fun cancelAttachment(id: String, attachmentId: String): TeachbackAttachment { cancelled = true; file = file.copy(status = "CANCELLED"); return file }
    }

    @Test fun parseAndExplicitSelectionGateSendAndSuccessfulTurnKeepsStudentTextSeparate() = runBlocking {
        val api = Service().apply { file = attachment(status = "PARSING"); parseGate = CompletableDeferred() }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); idle(vm); vm.edit("我自己的解释")
            vm.addAttachment(teachbackAttachmentInput("等分.txt", null, "每份相等".toByteArray(), caps))
            assertFalse(vm.canSendDraft()); vm.send(); assertTrue(api.turns.isEmpty())
            api.file = attachment(); api.parseGate!!.complete(Unit); filesIdle(vm)
            assertFalse(vm.canSendDraft()); val file = vm.state.value.draft.attachments.single()
            vm.selectAttachmentSpan(file.localId, "span", true); assertTrue(vm.canSendDraft()); vm.send(); idle(vm)
            assertEquals("我自己的解释", api.turns.single().text); assertTrue(api.turns.single().usedNotes)
            assertEquals(listOf("span"), api.turns.single().attachments.single().spanIds)
            assertEquals("", vm.state.value.draft.text); assertTrue(vm.state.value.draft.attachments.isEmpty())
        } finally { vm.close() }
    }

    @Test fun failedUploadKeepsInputAndSafeCauseRetryUsesSameReceiptUntilKnownTerminal() = runBlocking {
        val api = Service().apply { failure = ApiException(503, "PRIVATE_UPSTREAM_BODY", "TEACHBACK_ATTACHMENT_PARSE_FAILED") }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); idle(vm); vm.edit("保留讲解")
            vm.addAttachment(teachbackAttachmentInput("等分.txt", null, "每份相等".toByteArray(), caps)); filesIdle(vm)
            var file = vm.state.value.draft.attachments.single()
            assertEquals("保留讲解", vm.state.value.draft.text); assertNotNull(file.input)
            assertFalse(file.error!!.contains("PRIVATE_UPSTREAM")); assertTrue(file.error!!.contains("未能可靠读取"))
            api.failure = null; api.file = attachment(status = "FAILED"); vm.retryAttachment(file.localId); filesIdle(vm)
            assertEquals(api.inputs[0].clientRequestId, api.inputs[1].clientRequestId)
            api.file = attachment(); vm.retryAttachment(file.localId); filesIdle(vm)
            assertNotEquals(api.inputs[1].clientRequestId, api.inputs[2].clientRequestId)
            assertEquals("保留讲解", vm.state.value.draft.text)
        } finally { vm.close() }
    }

    @Test fun localFileReadReservesSlotBlocksSendAndCannotAttachToAnotherSession() = runBlocking {
        val api = Service(); val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); idle(vm); vm.edit("保留讲解")
            val local = vm.beginAttachmentRead("session")!!; assertFalse(vm.canSendDraft()); assertNull(vm.beginAttachmentRead("other"))
            vm.finishAttachmentRead("other", local, teachbackAttachmentInput("等分.txt", null, "每份相等".toByteArray(), caps))
            assertTrue(api.inputs.isEmpty())
            vm.finishAttachmentRead("session", local, null, "文件读取失败"); assertEquals("保留讲解", vm.state.value.draft.text)
            vm.removeAttachment(local); assertTrue(vm.canSendDraft())
        } finally { vm.close() }
    }

    @Test fun selectionLimitFailureDoesNotErasePreviousChoiceAndEvidenceMarksNotes() = runBlocking {
        val api = Service().apply { file = attachment("字".repeat(6001)).copy(spans = listOf(TeachbackAttachmentSpan("a", 1, null, 0, 6000, "a"), TeachbackAttachmentSpan("b", 2, null, 6000, 6001, "b"))) }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); idle(vm); vm.addAttachment(teachbackAttachmentInput("等分.txt", null, "每份相等".toByteArray(), caps)); filesIdle(vm)
            val local = vm.state.value.draft.attachments.single().localId
            vm.selectAttachmentSpan(local, "a", true); vm.selectAttachmentSpan(local, "b", true)
            assertEquals(listOf("a"), vm.state.value.draft.attachments.single().spanIds); assertNotNull(vm.state.value.error)
            vm.viewEvidence(listOf(TeachbackEvidence("attachment", "a", "字"))); vm.setUsedNotes(false); assertTrue(vm.state.value.draft.notesViewed); assertTrue(vm.state.value.draft.usedNotes)
        } finally { vm.close() }
    }

    @Test fun failedTurnRestoreReadsFrozenAttachmentWithoutNewUploadAndKeepsSelection() = runBlocking {
        val snapshot = TeachbackAttachmentSnapshot("file", "等分.txt", "TEXT", "file-hash", "content-hash", "text-v1", "text", listOf(TeachbackAttachmentSnapshotSpan("span", null, "分成大小相等的两份。", "span-hash")), emptyList())
        val failed = TeachbackTurn("turn", "request", 1, "explain", "失败也保留的讲解", true, "FAILED", createdAt = stamp, attachments = listOf(snapshot))
        val api = Service().apply { current = session().copy(turns = listOf(failed)) }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); idle(vm); vm.restore(failed); filesIdle(vm)
            assertEquals("失败也保留的讲解", vm.state.value.draft.text); assertEquals(listOf("span"), vm.state.value.draft.attachments.single().spanIds)
            assertTrue(api.inputs.isEmpty()); assertEquals(1, api.gets); assertTrue(vm.canSendDraft())
        } finally { vm.close() }
    }

    @Test fun explicitAttachmentCancelStopsPollingWithoutDiscardingExplanationOrOriginalFile() = runBlocking {
        val api = Service().apply { file = attachment(status = "PARSING"); parseGate = CompletableDeferred() }; val vm = TeachbackViewModel(api, this, 1)
        try {
            vm.open(planet(), "region"); idle(vm); vm.edit("原文")
            vm.addAttachment(teachbackAttachmentInput("等分.txt", null, "每份相等".toByteArray(), caps))
            withTimeout(5000) { vm.state.first { it.draft.attachments.firstOrNull()?.attachment?.status == "PARSING" } }
            val local = vm.state.value.draft.attachments.single().localId
            vm.cancelAttachment(local); filesIdle(vm)
            assertTrue(api.cancelled); assertEquals("CANCELLED", vm.state.value.draft.attachments.single().attachment!!.status)
            assertNotNull(vm.state.value.draft.attachments.single().input); assertEquals("原文", vm.state.value.draft.text); assertFalse(vm.canSendDraft())
        } finally { vm.close() }
    }
}
