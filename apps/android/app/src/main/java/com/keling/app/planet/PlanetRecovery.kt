package com.keling.app.planet

import com.keling.app.network.*
import kotlinx.serialization.Serializable
import kotlinx.serialization.EncodeDefault
import kotlinx.serialization.ExperimentalSerializationApi
import java.net.URI

@OptIn(ExperimentalSerializationApi::class)
@Serializable data class PlanetRecoveryInput(@EncodeDefault val clarification: String = "", @EncodeDefault val anchorUrls: List<String> = emptyList())
@Serializable data class PlanetReportedFailure(val code: String, val stage: String? = null, val reasons: List<String> = emptyList()) {
    fun safe(): GenerationFailure = if (code in setOf("CLIENT_NETWORK", "CLIENT_TIMEOUT")) clientGenerationFailure(code) else generationFailure(code, stage, reasons)
    companion object { fun from(value: GenerationFailure): PlanetReportedFailure {
        val safe = if (value.origin == "client") clientGenerationFailure(value.code) else generationFailure(value.code, value.stage, value.reasons)
        return PlanetReportedFailure(safe.code, safe.stage, safe.reasons)
    } }
}
@Serializable data class PlanetGenerationReportInput(
    val clientRequestId: String, val subject: String, val level: String, val goal: String,
    val contextMode: String, val questionCount: Int, val failure: PlanetReportedFailure,
    val recovery: PlanetRecoveryInput? = null,
)
@Serializable data class PlanetGenerationReport(
    val id: String, val subject: String, val level: String, val goal: String,
    val contextMode: String, val questionCount: Int, val failure: PlanetReportedFailure,
    val createdAt: String, val status: String, val recovery: PlanetRecoveryInput? = null,
)
@Serializable data class PlanetGenerationReports(val reports: List<PlanetGenerationReport> = emptyList())
@Serializable data class PlanetGenerationReportEnvelope(val report: PlanetGenerationReport)

/** Form snapshot deliberately has no credentials, signed draft, answers or teaching history. */
data class PlanetGenerationAttempt(
    val subject: String, val level: String, val goal: String, val contextMode: String,
    val questionCount: Int, val generateArtwork: Boolean = true, val ownModel: Boolean = false,
    val providerId: String = "", val model: String = "",
)
data class PlanetRecoveryForm(val clarification: String = "", val anchorText: String = "") {
    fun input(): PlanetRecoveryInput? {
        val value = PlanetRecoveryInput(clarification.trim(), anchorText.lineSequence().map(String::trim).filter(String::isNotBlank).toList())
        validatePlanetRecovery(value)
        return value.takeIf { it.clarification.isNotBlank() || it.anchorUrls.isNotEmpty() }
    }
    companion object { fun from(input: PlanetRecoveryInput?) = PlanetRecoveryForm(input?.clarification.orEmpty(), input?.anchorUrls?.joinToString("\n").orEmpty()) }
}
data class PlanetFormRestore(val revision: Long, val attempt: PlanetGenerationAttempt)

fun validatePlanetRecovery(value: PlanetRecoveryInput?) {
    if (value == null) return
    require(value.clarification.length <= 1200) { "主题说明与学习要求最多 1200 字元" }
    require(value.anchorUrls.size <= 3) { "最多填写 3 条资料链接" }
    val normalized = value.anchorUrls.map { raw -> runCatching {
        val uri = URI(raw).normalize(); val host = uri.host.orEmpty().lowercase(); val scheme = uri.scheme.orEmpty().lowercase()
        require(scheme in setOf("https", "http") && host.contains('.') && uri.rawUserInfo == null && raw.length <= 2000)
        require(!host.matches(Regex("[0-9.]+")) && !host.contains(':') && !listOf(".localhost", ".local", ".internal", ".test", ".invalid", ".example", ".onion").any(host::endsWith))
        val port = uri.port.takeIf { it >= 0 && !(scheme == "https" && it == 443) && !(scheme == "http" && it == 80) }?.let { ":$it" }.orEmpty()
        URI("$scheme://$host$port${uri.rawPath.orEmpty().trimEnd('/').ifBlank { "/" }}${uri.rawQuery?.let { "?$it" }.orEmpty()}").toASCIIString()
    }.getOrNull() }
    require(normalized.all { it != null }) { "请填写完整的公开 http 或 https 网页链接，不含登录凭据" }
    require(normalized.all { it!!.length <= 300 }) { "每条资料链接规范化后最多 300 字符，请提供原页面的较短正式链接" }
}

data class PlanetRecoveryRoute(val title: String, val action: String)
fun planetRecoveryRoute(value: GenerationFailure): PlanetRecoveryRoute = when {
    value.code == "AUTH_REQUIRED" -> PlanetRecoveryRoute("登录尚未完成", "登录后重新尝试")
    value.category in setOf("configuration", "access") -> PlanetRecoveryRoute("尚未连接 AI 模型", "检查配置后重新尝试")
    value.category in setOf("network", "timeout", "rate_limit") || value.code == "RESEARCH_UNAVAILABLE" -> PlanetRecoveryRoute("网络或检索暂不可用", "继续搜索")
    value.category == "review" || value.code == "CONTENT_REVIEW_INVALID" -> PlanetRecoveryRoute("生成内容需要核对", "补充资料，重新搜索")
    else -> PlanetRecoveryRoute("待探索记录", "补充主题说明后重试")
}
const val PLANET_REPORT_RECORDED = "已保存为待探索记录。你可以稍后恢复主题和设置，补充资料后重新尝试。报告保存不表示人工已接单。"
