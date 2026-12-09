package com.keling.app.planet

import com.keling.app.network.*
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.plugins.timeout
import io.ktor.client.plugins.expectSuccess
import io.ktor.client.request.*
import io.ktor.http.*
import kotlinx.serialization.Serializable
import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.json.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.withTimeout

@Serializable data class PlanetProvider(val id: String, val name: String, val chatModels: List<String> = emptyList(), val configured: Boolean = false)
@Serializable data class PlanetCatalog(val providers: List<PlanetProvider> = emptyList())
@Serializable data class GeneratePlanetInput(val subject: String, val level: String = "入门", val goal: String = "", val model: String? = null, val providerId: String? = null, val credentials: AccessCredentials? = null, val contextMode: String = "auto", val questionCount: Int = 12, val generateArtwork: Boolean = true, val recovery: PlanetRecoveryInput? = null) {
    override fun toString() = "GeneratePlanetInput(subject=$subject, credentials=[redacted])"
}
@Serializable data class GeneratedPlanet(val draft: PlanetDraft, val draftToken: String, @kotlinx.serialization.Transient val rawDraft: JsonObject? = null, @kotlinx.serialization.Transient val warnings: List<GenerationFailure> = emptyList())
@Serializable data class PlanetEnvelope(val planet: PlanetRecord)
@Serializable data class PlanetList(val planets: List<PlanetRecord> = emptyList())
@Serializable private data class ConfirmPlanet(val draft: PlanetDraft, val draftToken: String, val clientRequestId: String)
@Serializable private data class PlanetGenerationResponse(val draft: PlanetDraft? = null, val draftToken: String? = null, val jobId: String? = null, val jobToken: String? = null, val status: String? = null, val code: String? = null, val planet: PlanetRecord? = null, @kotlinx.serialization.Transient val rawDraft: JsonObject? = null, @kotlinx.serialization.Transient val progress: PlanetWorkProgress? = null, @kotlinx.serialization.Transient val failure: GenerationFailure? = null, @kotlinx.serialization.Transient val warnings: List<GenerationFailure> = emptyList())
@Serializable private data class RegeneratePlanetInput(val kind: String, val instruction: String, val clientRequestId: String, val questionId: String? = null, val draft: PlanetDraft? = null, val draftToken: String? = null)
data class PlanetRegenerationResult(val generated: GeneratedPlanet? = null, val planet: PlanetRecord? = null, val warnings: List<GenerationFailure> = emptyList())
@OptIn(ExperimentalSerializationApi::class)
private val signedPlanetJson = Json { encodeDefaults = true; explicitNulls = false }
private val planetResponseJson = Json { ignoreUnknownKeys = true }
private fun decodePlanetResponse(raw: JsonObject): PlanetGenerationResponse {
    val response = planetResponseJson.decodeFromJsonElement(PlanetGenerationResponse.serializer(), raw)
    val progress = parsePlanetWorkProgress(raw["progress"])
    return response.copy(rawDraft = raw["draft"] as? JsonObject, progress = progress,
        failure = if (response.status == "FAILED") readGenerationFailure(raw, progress?.steps?.filter { it.state == "failed" }?.singleOrNull()?.id) else null,
        warnings = readGenerationWarnings(raw))
}
private fun signedPlanetBody(body: JsonElement, rawDraft: JsonObject?): JsonObject = if (rawDraft == null) body.jsonObject else JsonObject(body.jsonObject + ("draft" to rawDraft))

class PlanetApi(private val token: String, private val client: HttpClient = KelingHttpClient.client, private val baseUrl: String = ApiConfig.actualBaseUrl) {
    private val creationSecret = java.util.UUID.randomUUID().toString().replace("-","")+java.util.UUID.randomUUID().toString().replace("-","")
    private val guest get() = GuestWorkspaces.find(token)
    private fun url(path: String = "") = "$baseUrl/learning/v1/planets$path"
    private fun HttpRequestBuilder.auth() { if (!token.startsWith("guest-memory:")) bearerAuth(token) }
    private fun HttpRequestBuilder.reportAuth() { auth(); guest?.learningPlanets?.reportKey()?.let { header("X-Planet-Report-Key", it) } }
    suspend fun generationReports(): List<PlanetGenerationReport> {
        guest?.ensureOpen()
        val result = client.get(url("/generation-reports")) { reportAuth() }.body<PlanetGenerationReports>()
        guest?.ensureOpen()
        return result.reports.filter { it.status == "recorded" }
    }
    suspend fun recordGenerationReport(input: PlanetGenerationReportInput): PlanetGenerationReport {
        validatePlanetRecovery(input.recovery); guest?.ensureOpen()
        val report = client.post(url("/generation-reports")) { reportAuth(); contentType(ContentType.Application.Json); setBody(input.copy(failure = PlanetReportedFailure.from(input.failure.safe()))) }.body<PlanetGenerationReportEnvelope>().report
        guest?.ensureOpen()
        require(report.status == "recorded" && report.id.isNotBlank()) { "记录尚未确认保存，请重试" }
        return report
    }
    suspend fun importNotebook(id:String,note:NoteData):PlanetNotebook {
        guest?.let { it.learningPlanets.rememberNotebook(id,PlanetNotebookEntry("legacy:${note.id}","supplement",note.title,note.content,java.time.Instant.now().toString()));return it.learningPlanets.notebook(id) }
        return client.post(url("/$id/notebook/import")){auth();contentType(ContentType.Application.Json);setBody(buildJsonObject{put("noteId",note.id)})}.body()
    }
    suspend fun saveTutorNotebook(id:String,event:PlanetNotebookEvent) { if(guest == null) notebookEvent(id,event) else guest!!.learningPlanets.rememberNotebook(id,PlanetNotebookEntry(event.id,event.kind ?: "dialogue",event.title,event.content,java.time.Instant.now().toString())) }
    suspend fun notebook(id: String): PlanetNotebook = guest?.learningPlanets?.notebook(id) ?: client.get(url("/$id/notebook")) { auth() }.body()
    suspend fun notebookEvent(id: String, event: PlanetNotebookEvent): PlanetNotebook = client.post(url("/$id/notebook/events")) { auth(); contentType(ContentType.Application.Json); setBody(event) }.body()
    suspend fun catalog(): PlanetCatalog = client.get(url("/catalog")) { auth() }.body()
    suspend fun tutorCatalog(): PlanetCatalog = client.get("$baseUrl/trial/workspace/catalog").body()
    suspend fun tutor(draft: PlanetDraft, region: PlanetRegion, question: PlanetQuestion, message: String, history: List<PlanetTutorTurn>, providerId: String, model: String, credentials: AccessCredentials? = null): TrialAnswer {
        guest?.ensureOpen()
        val payload = planetTutorPayload(draft, region, question, message, history, providerId, model, credentials)
        val response = client.post("$baseUrl/trial/workspace/chat") {
            auth(); expectSuccess = false; contentType(ContentType.Application.Json)
            timeout { requestTimeoutMillis = 95_000 }; setBody(payload)
        }
        val result = awaitAiResult(client, response, TrialAnswer.serializer(), if (guest == null) token else null, baseUrl)
        guest?.ensureOpen()
        require(result.answer.isNotBlank()) { "星芽没有返回内容，请重试" }
        return result
    }
    suspend fun create(input: GeneratePlanetInput, requestId:String, retryId:String?=null): PlanetCreation {
        guest?.ensureOpen()
        val body=signedPlanetJson.encodeToJsonElement(GeneratePlanetInput.serializer(),input).jsonObject
        return client.post(url(if(retryId==null) "/creations" else "/creations/$retryId/retry")){auth();if(guest!=null)header("X-Planet-Job-Token",creationSecret);contentType(ContentType.Application.Json);setBody(JsonObject(body+("clientRequestId" to JsonPrimitive(requestId))))}.body()
    }
    suspend fun creations():List<PlanetCreation> = if(guest!=null) emptyList() else client.get(url("/creations")){auth()}.body<PlanetCreations>().creations
    suspend fun creation(id:String,secret:String?):PlanetCreation = client.get(url("/creations/$id")){auth();secret?.let{header("X-Planet-Job-Token",it)}}.body()
    suspend fun generate(input: GeneratePlanetInput, onProgress: (PlanetWorkProgress) -> Unit = {}): GeneratedPlanet {
        require(input.subject.trim().length in 1..80 && input.level.trim().length in 1..80 && input.goal.length <= 300) { "请缩短学科、基础或学习目标" }
        require(input.contextMode in listOf("auto", "general", "internet_culture") && input.questionCount in listOf(6, 12, 18)) { "请选择有效语境和题量" }
        validatePlanetRecovery(input.recovery)
        guest?.ensureOpen()
        return withTimeout(600_000) {
            val result = awaitJob(decodePlanetResponse(client.post(url("/generate")) { auth(); contentType(ContentType.Application.Json); timeout { requestTimeoutMillis = 120_000; socketTimeoutMillis = 120_000 }; setBody(input) }.body()), onProgress)
            guest?.ensureOpen()
            GeneratedPlanet(requireNotNull(result.draft), requireNotNull(result.draftToken), result.rawDraft, result.warnings)
        }
    }
    private suspend fun awaitJob(initial: PlanetGenerationResponse, onProgress: (PlanetWorkProgress) -> Unit): PlanetGenerationResponse {
        var result = initial
        result.progress?.let(onProgress)
        while (result.planet == null && (result.draft == null || result.draftToken == null)) {
            guest?.ensureOpen()
            if (result.status == "FAILED") { val failure = result.failure ?: generationFailure(result.code); throw ApiException(502, generationFailureText(failure), failure.code, failure) }
            require(!initial.jobId.isNullOrBlank() && result.status in listOf("RUNNING", "PENDING")) { "生成服务返回的任务无效，请重试" }
            delay(1500)
            result = decodePlanetResponse(client.get(url("/generation-jobs/${initial.jobId}")) { auth(); initial.jobToken?.takeIf { it.isNotBlank() }?.let { header("X-Planet-Job-Token", it) } }.body())
            result.progress?.let(onProgress)
        }
        guest?.ensureOpen()
        return result
    }
    suspend fun regenerate(current: PlanetRecord?, generated: GeneratedPlanet?, kind: String, questionId: String?, instruction: String, requestId: String, onProgress: (PlanetWorkProgress) -> Unit = {}): PlanetRegenerationResult = withTimeout(600_000) {
        require(kind in listOf("question", "artwork", "similar") && instruction.trim().isNotEmpty() && instruction.length <= 800) { "请填写修改要求（不超过800字）" }
        require(current != null || generated != null) { "请先生成星球" }
        if (kind in listOf("question", "similar")) require(!questionId.isNullOrBlank() && (current?.draft ?: generated?.draft)?.regions?.any { region -> region.questions.any { it.id == questionId } } == true) { "请选择当前星球中的题目" }
        guest?.ensureOpen()
        val signed = generated ?: if (guest != null && current != null) guest!!.learningPlanets.signedPreview(current.id) else null
        val result = awaitJob(decodePlanetResponse(client.post(url(if (current != null && guest == null) "/${current.id}/regenerate" else "/regenerate-preview")) {
            auth(); contentType(ContentType.Application.Json); timeout { requestTimeoutMillis = 120_000; socketTimeoutMillis = 120_000 }
            setBody(signedPlanetBody(signedPlanetJson.encodeToJsonElement(RegeneratePlanetInput.serializer(), RegeneratePlanetInput(kind, instruction.trim(), requestId, questionId, signed?.draft, signed?.draftToken)), signed?.rawDraft))
        }.body()), onProgress)
        val preview = result.draft?.let { GeneratedPlanet(it, requireNotNull(result.draftToken), result.rawDraft, result.warnings) }
        if (guest != null && current != null) PlanetRegenerationResult(planet = guest!!.learningPlanets.replaceDraft(current.id, requireNotNull(preview)), warnings = result.warnings)
        else PlanetRegenerationResult(preview, result.planet, result.warnings)
    }
    suspend fun list(): PlanetList = guest?.let { PlanetList(it.learningPlanets.list()) } ?: client.get(url()) { auth() }.body()
    suspend fun get(id: String): PlanetRecord = guest?.learningPlanets?.get(id) ?: client.get(url("/$id")) { auth() }.body<PlanetEnvelope>().planet
    suspend fun confirm(generated: GeneratedPlanet, requestId: String): PlanetRecord {
        guest?.let { workspace -> return workspace.learningPlanets.add(generated.draft, generated.draftToken, generated.rawDraft) {
            val d = generated.draft
            val graph = planetPreviewGraph(d)
            val course = workspace.createCourse(d.subject, d.planetStyleIndex, code = "AI_PLANET").course!!
            val regionNodes = mutableMapOf<String, String>()
            if (graph != null) {
                graph.nodes.forEach { node -> regionNodes[node.id] = workspace.saveGraphNode(course.id, null, com.keling.app.graph.GraphNodeInput(node.name, node.description, emptyList(), 3, 0f)) }
                graph.nodes.forEach { node -> workspace.saveGraphNode(course.id, regionNodes.getValue(node.id), com.keling.app.graph.GraphNodeInput(node.name, node.description, node.parentIds.map { regionNodes.getValue(it) }, 3, 0f)) }
            } else d.regions.forEach { region -> regionNodes[region.id] = workspace.saveGraphNode(course.id, null, com.keling.app.graph.GraphNodeInput(region.title, region.lesson, region.prerequisiteIds.mapNotNull { regionNodes[it] }, 3, 0f)) }
            d.regions.firstOrNull()?.let { workspace.createTask(WorkspaceTaskInput("探索：${it.title}", it.description, course.id, it.estimatedMinutes)) }
            course.id
        } }
        return client.post(url("/confirm")) { auth(); contentType(ContentType.Application.Json); setBody(signedPlanetBody(signedPlanetJson.encodeToJsonElement(ConfirmPlanet.serializer(), ConfirmPlanet(generated.draft, generated.draftToken, requestId)), generated.rawDraft)) }.body<PlanetEnvelope>().planet
    }
    suspend fun answer(id: String, questionId: String, selected: Int, requestId: String): PlanetAnswerResult = answer(id, questionId, PlanetResponse(selectedIndex = selected), requestId)
    suspend fun answer(id: String, questionId: String, response: PlanetResponse, requestId: String): PlanetAnswerResult = guest?.learningPlanets?.answer(id, questionId, response, requestId)
        ?: client.post(url("/$id/answers")) { auth(); contentType(ContentType.Application.Json); setBody(buildJsonObject {
            put("questionId", questionId); put("clientRequestId", requestId)
            response.selectedIndex?.let { put("selectedIndex", it) }
            response.selectedIndices?.let { indices -> putJsonArray("selectedIndices") { indices.forEach { add(it) } } }
            response.orderedIndices?.let { indices -> putJsonArray("orderedIndices") { indices.forEach { add(it) } } }
            response.text?.let { put("text", it) }
            response.selfReview?.let { put("selfReview", it) }
        }) }.body()
}
