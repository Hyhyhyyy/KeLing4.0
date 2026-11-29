package com.keling.app.learning

import com.keling.app.network.*
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.*
import io.ktor.http.*

interface LearningService {
    suspend fun timer(): StudyTimerResponse
    suspend fun start(input: StudyTimerStartInput): StudyTimerResponse
    suspend fun action(id: String, input: StudyTimerActionInput): StudyTimerResponse
    suspend fun mastery(courseId: String): CourseMastery
}
class LearningApi(private val token: String, private val client: HttpClient = KelingHttpClient.client, private val origin: String = ApiConfig.actualBaseUrl): LearningService {
    private val guest get() = GuestWorkspaces.find(token)
    private fun url(path: String) = "$origin/learning/v1$path"
    private fun safeId(id: String): String { require(id.matches(Regex("[A-Za-z0-9_-]{1,200}"))); return id }
    override suspend fun timer(): StudyTimerResponse = guest?.studyTimer?.get() ?: client.get(url("/study-timer")) { bearerAuth(token) }.body()
    override suspend fun start(input: StudyTimerStartInput): StudyTimerResponse = guest?.studyTimer?.start(input) ?: client.post(url("/study-timer/start")) { bearerAuth(token); contentType(ContentType.Application.Json); setBody(input) }.body()
    override suspend fun action(id: String, input: StudyTimerActionInput): StudyTimerResponse = guest?.studyTimer?.action(id, input) ?: client.post(url("/study-timer/${safeId(id)}/actions")) { bearerAuth(token); contentType(ContentType.Application.Json); setBody(input) }.body()
    override suspend fun mastery(courseId: String): CourseMastery = guest?.courseMastery(courseId) ?: client.get(url("/courses/${safeId(courseId)}/mastery")) { bearerAuth(token) }.body()
}
