package com.keling.app.planet

import com.keling.app.network.*
import io.ktor.client.plugins.HttpRequestTimeoutException
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.serialization.SerializationException
import java.io.IOException

fun planetGenerationFailure(error: Exception, progress: PlanetWorkProgress? = null): GenerationFailure {
    if (error is TimeoutCancellationException || error is HttpRequestTimeoutException) return clientGenerationFailure("CLIENT_TIMEOUT")
    if (error is IOException || error is java.nio.channels.UnresolvedAddressException) return clientGenerationFailure("CLIENT_NETWORK")
    val failedStage = progress?.steps?.filter { it.state == "failed" }?.singleOrNull()?.id
    if (error is ApiException) {
        error.generationFailure?.let { return if (it.origin == "client") clientGenerationFailure(it.code) else generationFailure(it.code, it.stage ?: failedStage, it.reasons) }
        return generationFailure(error.code ?: generationHttpFallbackCode(error.statusCode), failedStage)
    }
    return generationFailure(when (error) { is SerializationException -> "INVALID_RESPONSE"; is IllegalArgumentException -> "VALIDATION"; else -> "MODEL_FAILED" }, failedStage)
}
