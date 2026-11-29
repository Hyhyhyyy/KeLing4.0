package com.keling.app.learning

import com.keling.app.graph.*
import com.keling.app.network.*
import com.keling.app.teachback.*
import io.ktor.client.engine.mock.*
import io.ktor.http.*
import io.ktor.http.content.TextContent
import kotlinx.coroutines.*
import kotlinx.coroutines.test.*
import kotlinx.serialization.json.*
import org.junit.Assert.*
import org.junit.Test
import java.time.Instant

@OptIn(ExperimentalCoroutinesApi::class)
class LearningProgressTest {
    private val stamp = "2026-11-29T00:00:00Z"
    private val epoch = Instant.parse(stamp).toEpochMilli()
    private fun timer(status: String = "RUNNING") = StudyTimerSession("t", "c", "课程", status = status, version = 2, elapsedMs = 120000, asOf = stamp, runningSince = "2026-11-28T23:58:00Z", startedAt = stamp, updatedAt = stamp, creditedMinutes = 2)

    @Test fun canonicalFingerprintMatchesExecutedSharedContractWithChineseEmojiAndNewlines() {
        val fixture = Json.parseToJsonElement(javaClass.getResourceAsStream("/learning-node-fingerprint.json")!!.bufferedReader().readText()).jsonObject
        val node = Json.decodeFromJsonElement(LearningNodeContent.serializer(), fixture.getValue("node"))
        assertEquals(fixture.getValue("key").jsonPrimitive.content, knowledgeNodeContentKey(node))
        assertEquals("3c9f513f3186618eb28f20357bba619b71014be44279ce64d6671defd0bbe56e", fingerprintKnowledgeNode(node))
        assertEquals(fingerprintKnowledgeNode(node), fingerprintKnowledgeNode(node.copy(parentIds = node.parentIds.reversed())))
    }
    @Test fun displayAddsOnlyMonotonicDeltaAndNeverRunningSinceOrDeviceEpoch() {
        assertEquals(125000, studyTimerElapsed(timer(), epoch + 5000))
        val state = LearningUiState(timer(), receivedAtElapsedMs = 3000)
        assertEquals(125000, displayedTimerElapsed(state, 8000))
        assertEquals(120000, displayedTimerElapsed(state.copy(timer = timer("PAUSED")), 800000))
        assertEquals(120000, displayedTimerElapsed(state, 1000))
        assertEquals("35 秒", studyDurationLabel(35000))
        assertEquals("1 分 5 秒", studyDurationLabel(65000))
        assertEquals("00:00:35", studyTimerLabel(35000))
    }

    @Test fun teachRequestBridgeRejectsOtherCourseSessionAndUnknownNode() {
        val valid = """{"type":"keling-graph:teachRequested","protocol":1,"courseId":"c","sessionId":"s","nodeId":"n"}"""
        assertEquals("n",decodeGraphEvent(valid,"c","s",setOf("n"))?.nodeId)
        assertNull(decodeGraphEvent(valid,"other","s",setOf("n")))
        assertNull(decodeGraphEvent(valid,"c","stale",setOf("n")))
        assertNull(decodeGraphEvent(valid,"c","s",setOf("deleted")))
    }

    @Test fun nodeTeachingPostsCourseAndSelectedNodeWithoutPracticeAnswer() = runBlocking {
        val source=TeachbackSource("fp",stamp,"节点内容",emptyList(),emptyList(),TeachbackNodeSource("n","节点","解释",emptyList(),"c","nodefp"))
        val session=TeachbackSession("tb","","n","课程","节点",1,1,"explain","READY","CURRENT",source,emptyList(),stamp,stamp,3,"c","n")
        val client=createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertEquals("Bearer account",request.headers[HttpHeaders.Authorization])
            if(request.method==HttpMethod.Get){assertEquals("c",request.url.parameters["courseId"]);assertEquals("n",request.url.parameters["nodeId"]);respond(Json.encodeToString(TeachbackList.serializer(),TeachbackList(listOf(session))),HttpStatusCode.OK,headersOf(HttpHeaders.ContentType,"application/json"))}
            else {val body=Json.parseToJsonElement((request.body as TextContent).text).jsonObject;assertEquals(setOf("courseId","nodeId","clientRequestId"),body.keys);assertEquals("n",body["nodeId"]!!.jsonPrimitive.content);respond(Json.encodeToString(TeachbackEnvelope.serializer(),TeachbackEnvelope(session)),HttpStatusCode.OK,headersOf(HttpHeaders.ContentType,"application/json"))}
        } } }
        try {val api=TeachbackApi("account",client,"https://fixture.test/api");assertEquals("n",api.startNode("c",LearningNodeContent("n","节点","解释",emptyList()),null,null,"receipt").nodeId);assertEquals("tb",api.listNode("c","n").single().id)} finally {client.close()}
    }
    @Test fun explicitGuestStartAndIdempotentStopPreserveSecondsAcrossSessions() {
        var clock = epoch; var creditedMs = 0L; var credits = 0; var closed = false
        val timer = GuestStudyTimer({ check(!closed) }, { _, _ -> "数学" }, { _, _, start, end -> val before = creditedMs / 60000; creditedMs += end - start; credits++; (creditedMs / 60000 - before).toInt() }, { clock })
        clock += 30000; assertNull(timer.get().session); assertEquals(0, credits)
        val firstInput = StudyTimerStartInput("c", clientRequestId = "start1")
        val first = timer.start(firstInput).session!!; assertEquals(first.id, timer.start(firstInput).session!!.id)
        try { timer.start(StudyTimerStartInput("other", clientRequestId = "parallel")); fail() } catch(e: ApiException) { assertEquals(409, e.statusCode) }
        clock += 30000
        val stop = StudyTimerActionInput("stop", 1, "stop1")
        assertEquals(0, timer.action(first.id, stop).session!!.creditedMinutes)
        timer.action(first.id, stop); assertEquals(1, credits)
        val second = timer.start(StudyTimerStartInput("c", clientRequestId = "start2")).session!!
        clock += 30000; assertEquals(1, timer.action(second.id, StudyTimerActionInput("stop", 1, "stop2")).session!!.creditedMinutes)
        assertEquals(60000, creditedMs); assertEquals(2, credits)
        timer.close(); closed = true; try { timer.get(); fail() } catch(_: IllegalStateException) { }
    }
    @Test fun pauseIntervalsNeverCountPausedTimeOrCreditTwice() {
        var now = epoch; var ms = 0L
        val timer = GuestStudyTimer({}, { _, _ -> "数学" }, { _, _, a, b -> ms += b-a; 0 }, { now })
        val first = timer.start(StudyTimerStartInput("c", clientRequestId = "s")).session!!
        now += 30000; timer.action(first.id, StudyTimerActionInput("pause", 1, "p"))
        now += 600000; assertEquals(30000, timer.get().session!!.elapsedMs)
        try { timer.action(first.id, StudyTimerActionInput("resume", 1, "stale")); fail() } catch(e: ApiException) { assertEquals(409, e.statusCode) }
        timer.action(first.id, StudyTimerActionInput("resume", 2, "r")); now += 30000
        assertEquals(60000, timer.action(first.id, StudyTimerActionInput("stop", 3, "done")).session!!.elapsedMs)
        assertEquals(60000, ms)
    }
    @Test fun guestCrossMidnightSecondsAggregateBeforeMonthlyRoundingAndNeverDuplicateTaskTime() {
        var now = Instant.parse("2026-11-29T15:59:30Z").toEpochMilli()
        val guest=GuestWorkspaces.create(timerClock={now})
        try {
            val course=guest.createCourse("计时测试").course!!.id
            val task=guest.createTask(WorkspaceTaskInput("任务",courseId=course)).task!!
            val first=guest.studyTimer.start(StudyTimerStartInput(course,task.id,"s")).session!!
            now+=60000;assertEquals(60000L,guest.profile.totalStudyMs)
            val stop=StudyTimerActionInput("stop",1,"stop");guest.studyTimer.action(first.id,stop);guest.studyTimer.action(first.id,stop)
            guest.complete(task.id,0);guest.complete(task.id,0)
            val calendar=guest.journeyCalendar("2026-11")
            assertEquals(0,calendar.days.first{it.date=="2026-11-29"}.studyMinutes)
            assertEquals(0,calendar.days.first{it.date=="2026-11-30"}.studyMinutes)
            assertEquals(1,calendar.totals.studyMinutes);assertEquals(1,guest.profile.totalStudyMinutes)
            assertEquals(1,guest.courseList().courses!!.single().studySessionCount)
            assertEquals(0,guest.profile.historicalStudyMinutes)
        } finally {GuestWorkspaces.close(guest.token)}
    }
    @Test fun graphProjectionRequiresCurrentContentEvidenceAndIgnoresManualMastery() {
        val node = GraphNode("n", "c", "原理", "原因", masteryLevel = 1f)
        val doc = GraphDocument(listOf(node))
        assertEquals(0f, projectGraphMastery(doc, null).nodes.single().masteryLevel)
        val proof = NodeMastery(node.id, node.name, node.description, node.parentIds, fingerprintKnowledgeNode(LearningNodeContent(node.id,node.name,node.description,node.parentIds)), "mastered")
        val mastery = CourseMastery("c",1,1,1.0,listOf(proof))
        assertEquals(1f, projectGraphMastery(doc,mastery).nodes.single().masteryLevel)
        assertEquals(0f, projectGraphMastery(doc.copy(nodes=listOf(node.copy(description="修改后"))),mastery).nodes.single().masteryLevel)
    }
    @Test fun guestMasteryTracksOnlyCurrentNodesAndDoesNotTrustAChatWithoutAssessment() {
        val guest = GuestWorkspaces.create()
        try {
            val course = guest.createCourse("等分").course!!.id; val id = guest.addSource(course,"单位整体","同一个整体分成相同份")
            val node = guest.courseMastery(course).nodes.single()
            val source = TeachbackSource("s",stamp,"讲义",emptyList(),emptyList(),TeachbackNodeSource(node.id,node.name,node.description,node.parentIds,course,node.fingerprint))
            val evidence = listOf(TeachbackEvidence("student","turn","我解释了整体与等份"))
            val criteria = listOf("concept","reasoning","transfer").map { TeachbackNodeCriterion(it,true,"明确说明",evidence) }
            val assistant = TeachbackAssistant("复述","","transfer",emptyList(),evidence,nodeAssessment = TeachbackNodeAssessment(id,"demonstrated","三方面有依据",criteria))
            val turn = TeachbackTurn("turn","request",1,"transfer","我解释了整体与等份",false,"SUCCEEDED",assistant,createdAt=stamp,completedAt=stamp)
            val session = TeachbackSession("tb","planet","r","等分","单位整体",7,1,"review","READY","SNAPSHOT",source,listOf(turn),stamp,stamp,3,course,id)
            guest.rememberNodeEvidence(session.copy(turns=listOf(turn.copy(assistant=assistant.copy(nodeAssessment=null)))))
            assertEquals(0,guest.courseMastery(course).mastered)
            guest.rememberNodeEvidence(session); assertEquals(1.0,guest.courseMastery(course).ratio,0.0)
            val extra = guest.addSource(course,"新节点","新概念"); assertEquals(.5,guest.courseMastery(course).ratio,0.0)
            guest.saveGraphNode(course,id,GraphNodeInput(node.name,"内容改变",emptyList(),3,1f)); assertEquals(0,guest.courseMastery(course).mastered)
            guest.deleteGraphNode(course,extra); assertEquals(1,guest.courseMastery(course).total)
        } finally { GuestWorkspaces.close(guest.token) }
    }
    @Test fun accountTimerAndNodeTeachingUseExplicitApiAndNoPracticeWrite() = runBlocking {
        val calls = mutableListOf<String>(); val json = Json { encodeDefaults=true }
        val client = createApiHttpClient(MockEngine) { engine { addHandler { request ->
            assertEquals("Bearer account",request.headers[HttpHeaders.Authorization]); val path=request.url.encodedPath;calls+=path
            if(request.method==HttpMethod.Post){ val body=Json.parseToJsonElement((request.body as TextContent).text).jsonObject; assertFalse(body.containsKey("actualMinutes"));assertFalse(body.containsKey("answers"));assertFalse(body.containsKey("masteryLevel")) }
            if(path.endsWith("/mastery")) respond(json.encodeToString(CourseMastery.serializer(),CourseMastery("c",0,0,0.0,emptyList())),HttpStatusCode.OK,headersOf(HttpHeaders.ContentType,"application/json"))
            else respond(json.encodeToString(StudyTimerResponse.serializer(),StudyTimerResponse(timer(),stamp)),HttpStatusCode.OK,headersOf(HttpHeaders.ContentType,"application/json"))
        } } }
        try { val api=LearningApi("account",client,"https://fixture.test/api");api.timer();api.start(StudyTimerStartInput("c",clientRequestId="s"));api.action("t",StudyTimerActionInput("pause",2,"p"));api.mastery("c"); assertEquals(listOf("/api/learning/v1/study-timer","/api/learning/v1/study-timer/start","/api/learning/v1/study-timer/t/actions","/api/learning/v1/courses/c/mastery"),calls) } finally { client.close() }
    }
    @Test fun transportRetryKeepsStartReceiptAndConflictRefreshesWithoutDuplicateWrite() = runBlocking {
        Dispatchers.setMain(Dispatchers.Unconfined)
        val ids=mutableListOf<String>();var calls=0
        val api=object:LearningService {
            override suspend fun timer()=StudyTimerResponse(null,stamp)
            override suspend fun start(input:StudyTimerStartInput):StudyTimerResponse { ids+=input.clientRequestId;calls++;if(calls==1)throw java.io.IOException("fixture");return StudyTimerResponse(this@LearningProgressTest.timer(),stamp) }
            override suspend fun action(id:String,input:StudyTimerActionInput)=throw ApiException(409,"fixture")
            override suspend fun mastery(courseId:String)=CourseMastery(courseId,0,0,0.0,emptyList())
        }
        val vm=LearningViewModel("account",api)
        try { vm.refresh();vm.start("c");assertNotNull(vm.state.value.error);vm.start("c");assertEquals(2,calls);assertEquals(ids[0],ids[1]);assertEquals("RUNNING",vm.state.value.timer?.status);vm.action("stop");assertNull(vm.state.value.timer);assertNotNull(vm.state.value.error) } finally { vm.shutdown();Dispatchers.resetMain() }
    }

    @Test fun contentEditDuringInFlightMasteryReadQueuesFreshResult() = runBlocking {
        Dispatchers.setMain(Dispatchers.Unconfined)
        val pending=CompletableDeferred<CourseMastery>();var reads=0
        val api=object:LearningService {
            override suspend fun timer()=StudyTimerResponse(null,stamp)
            override suspend fun start(input:StudyTimerStartInput)=error("No timer write")
            override suspend fun action(id:String,input:StudyTimerActionInput)=error("No timer write")
            override suspend fun mastery(courseId:String):CourseMastery {reads++;return if(reads==1)pending.await() else CourseMastery(courseId,0,2,0.0,emptyList())}
        }
        val vm=LearningViewModel("account",api)
        try {vm.refreshMastery("c");vm.refreshMastery("c");assertEquals(1,reads);pending.complete(CourseMastery("c",0,1,0.0,emptyList()));assertEquals(2,reads);assertEquals(2,vm.state.value.mastery["c"]?.total)} finally {vm.shutdown();Dispatchers.resetMain()}
    }
}
