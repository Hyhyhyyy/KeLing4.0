package com.keling.app.planet

import kotlinx.serialization.Serializable

@Serializable data class PlanetDiagramPoint(val x: Float, val y: Float)
/** Optional coordinates keep old signed drafts unchanged; only the fields for kind are rendered. */
@Serializable data class PlanetDiagramElement(
    val kind: String, val tone: String,
    val x: Float? = null, val y: Float? = null, val width: Float? = null, val height: Float? = null,
    val cx: Float? = null, val cy: Float? = null, val rx: Float? = null, val ry: Float? = null,
    val x1: Float? = null, val y1: Float? = null, val x2: Float? = null, val y2: Float? = null,
    val arrow: Boolean? = null, val points: List<PlanetDiagramPoint>? = null, val closed: Boolean? = null,
    val text: String? = null, val size: String? = null, val align: String? = null
)
@Serializable data class PlanetQuestionDiagram(val title: String, val description: String, val elements: List<PlanetDiagramElement>)
@Serializable data class PlanetQuestionLink(val sourceId: String, val label: String, val excerpt: String)
@Serializable data class PlanetQuestionMaterials(val links: List<PlanetQuestionLink>? = null, val diagram: PlanetQuestionDiagram? = null)
data class PlanetResolvedQuestionLink(val label: String, val excerpt: String, val url: String)

val planetDiagramTextSizes = mapOf("small" to 16f, "normal" to 20f, "large" to 26f)
val planetDiagramColors = mapOf("ink" to 0xFF18354AL, "mint" to 0xFF71BDA7L, "gold" to 0xFFEBC769L, "paper" to 0xFFFFF6DFL)
private fun Float?.within(max: Float, min: Float = 0f) = this != null && isFinite() && this in min..max
private fun String?.validText(max: Int) = this != null && trim().length in 1..max

fun PlanetQuestionDiagram.isSafe(): Boolean = title.validText(80) && description.validText(800) && elements.size in 1..32 && elements.all { e ->
    e.tone in planetDiagramColors && when (e.kind) {
        "rect" -> e.x.within(600f) && e.y.within(360f) && e.width.within(600f, 1f) && e.height.within(360f, 1f) && e.x!! + e.width!! <= 600 && e.y!! + e.height!! <= 360
        "ellipse" -> e.cx.within(600f) && e.cy.within(360f) && e.rx.within(300f, 1f) && e.ry.within(180f, 1f) && e.cx!! - e.rx!! >= 0 && e.cx + e.rx <= 600 && e.cy!! - e.ry!! >= 0 && e.cy + e.ry <= 360
        "line" -> e.x1.within(600f) && e.y1.within(360f) && e.x2.within(600f) && e.y2.within(360f)
        "polyline" -> e.points?.let { points -> points.size in 2..12 && points.all { it.x.within(600f) && it.y.within(360f) } } == true
        "text" -> e.x.within(580f, 20f) && e.y.within(338f, 22f) && e.text.validText(30) && e.size in planetDiagramTextSizes && e.align in setOf("start", "middle", "end")
        else -> false
    }
}

fun planetQuestionLinks(question: PlanetQuestion, research: PlanetResearch?): List<PlanetResolvedQuestionLink> {
    val links = question.materials?.links ?: return emptyList()
    if (links.size !in 1..2 || links.map { it.sourceId }.distinct().size != links.size) return emptyList()
    val sources = (question.practiceResearch ?: research)?.sources.orEmpty()
    return links.mapNotNull { link ->
        val source = sources.singleOrNull { it.id == link.sourceId } ?: return@mapNotNull null
        val url = planetSourceLink(source.url) ?: return@mapNotNull null
        if (!link.label.validText(60) || !link.excerpt.validText(600) || !source.snippet.contains(link.excerpt)) return@mapNotNull null
        PlanetResolvedQuestionLink(link.label, link.excerpt, url)
    }
}

/** Same visible material as the question card; deliberately excludes solution and explanation fields. */
fun planetQuestionMaterialText(question: PlanetQuestion, research: PlanetResearch?): String = buildString {
    planetQuestionLinks(question, research).forEach { append("题面材料：").append(it.label).append('\n').append(it.excerpt).append("\n原文：").append(it.url).append('\n') }
    question.materials?.diagram?.takeIf { it.isSafe() }?.let { diagram ->
        append("题面图示：").append(diagram.title).append('\n').append(diagram.description)
        val labels = diagram.elements.filter { it.kind == "text" }.mapNotNull { it.text }
        if (labels.isNotEmpty()) append("\n图中文字：").append(labels.joinToString("；"))
    }
}
