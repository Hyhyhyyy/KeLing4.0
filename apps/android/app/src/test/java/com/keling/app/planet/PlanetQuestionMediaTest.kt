package com.keling.app.planet

import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.json.*
import org.junit.Assert.*
import org.junit.Test

@OptIn(ExperimentalSerializationApi::class)
class PlanetQuestionMediaTest {
    private val stamp = "2026-11-30T00:00:00Z"
    private val source = PlanetSource("s", "二分查找", "https://example.org/search", "有序序列每次排除一半候选区域。")
    private val research = PlanetResearch("grounded", "二分查找", listOf(source), stamp)
    private val diagram = PlanetQuestionDiagram("候选区域", "从左到右为整个有序区间，箭头指向下一轮候选区。", listOf(
        PlanetDiagramElement("rect", "mint", x = 20f, y = 30f, width = 280f, height = 60f),
        PlanetDiagramElement("ellipse", "gold", cx = 400f, cy = 60f, rx = 30f, ry = 30f),
        PlanetDiagramElement("line", "ink", x1 = 300f, y1 = 60f, x2 = 360f, y2 = 60f, arrow = true),
        PlanetDiagramElement("polyline", "ink", points = listOf(PlanetDiagramPoint(20f, 120f), PlanetDiagramPoint(400f, 120f), PlanetDiagramPoint(400f, 180f)), closed = true),
        PlanetDiagramElement("text", "ink", x = 160f, y = 70f, text = "候选区", size = "normal", align = "middle")
    ))
    private val materials = PlanetQuestionMaterials(listOf(PlanetQuestionLink("s", "题面资料", "每次排除一半候选区域")), diagram)
    private val question = PlanetQuestion("q", "如何排除候选区？", listOf("比较", "随机"), 0, "EXPLANATION_SECRET", referenceAnswer = "REFERENCE_SECRET", rubric = listOf("RUBRIC_SECRET"), materials = materials)

    @Test fun safeDiagramSupportsAllFivePrimitivesAndRejectsCoordinatesOrUnknownKinds() {
        assertTrue(diagram.isSafe())
        val base = diagram.elements.first()
        listOf(base.copy(x = Float.NaN), base.copy(width = 601f), base.copy(x = -1f), base.copy(kind = "svg"), base.copy(tone = "url(secret)"), base.copy(width = null)).forEach { assertFalse(diagram.copy(elements = listOf(it)).isSafe()) }
        assertFalse(diagram.copy(elements = List(33) { base }).isSafe())
        assertFalse(diagram.copy(elements = listOf(diagram.elements.last().copy(y = 350f))).isSafe())
        assertFalse(diagram.copy(elements = listOf(PlanetDiagramElement("polyline", "ink", points = listOf(PlanetDiagramPoint(1f, 2f))))).isSafe())
        assertFalse(diagram.copy(elements = listOf(PlanetDiagramElement("ellipse", "gold", cx = 10f, cy = 10f, rx = 30f, ry = 30f))).isSafe())
    }

    @Test fun linksResolveOnlyActualSelectedResearchAndContinuousExcerpts() {
        assertEquals(source.url, planetQuestionLinks(question, research).single().url)
        assertTrue(planetQuestionLinks(question, null).isEmpty())
        assertTrue(planetQuestionLinks(question.copy(practiceResearch = research.copy(sources = emptyList())), research).isEmpty())
        assertTrue(planetQuestionLinks(question.copy(materials = materials.copy(links = listOf(PlanetQuestionLink("s", "伪摘录", "不存在的内容")))), research).isEmpty())
        assertTrue(planetQuestionLinks(question, research.copy(sources = listOf(source.copy(url = "javascript:alert(1)")))).isEmpty())
        assertTrue(planetQuestionLinks(question.copy(materials = materials.copy(links = materials.links!! + materials.links!!)), research).isEmpty())
    }

    @Test fun legacyQuestionOmitsMaterialsAndDiagramRoundTripDoesNotAddShapeFields() {
        val json = Json { encodeDefaults = true; explicitNulls = false; ignoreUnknownKeys = true }
        val old = question.copy(materials = null)
        val raw = json.encodeToJsonElement(PlanetQuestion.serializer(), old).jsonObject
        assertFalse(raw.containsKey("materials")); assertNull(json.decodeFromJsonElement(PlanetQuestion.serializer(), raw).materials)
        val encoded = json.encodeToJsonElement(PlanetQuestion.serializer(), question).jsonObject
        assertEquals(question, json.decodeFromJsonElement(PlanetQuestion.serializer(), encoded))
        val shapes = encoded.getValue("materials").jsonObject.getValue("diagram").jsonObject.getValue("elements").jsonArray
        assertEquals(setOf("kind", "tone", "x", "y", "width", "height"), shapes.first().jsonObject.keys)
        assertFalse(shapes.last().jsonObject.containsKey("arrow")); assertFalse(shapes.last().jsonObject.containsKey("points"))
    }

    @Test fun tutorReceivesVisibleQuestionMaterialSeparatelyFromAnswers() {
        val region = PlanetRegion("r", "查找", "区间", estimatedMinutes = 5, lesson = "有序序列", objectives = emptyList(), questions = listOf(question))
        val draft = PlanetDraft("p", "算法", title = "算法星球", story = "探索", planetStyleIndex = 0, regions = listOf(region), generatedBy = PlanetGenerator("test", "test", stamp), research = research)
        val payload = planetTutorPayload(draft, region, question, "如何理解图中的箭头？", emptyList(), "public", "model")
        val sources = payload.getValue("sources").jsonArray
        assertEquals(2, sources.size)
        val text = sources[1].jsonObject.getValue("text").jsonPrimitive.content
        assertTrue(text.contains(diagram.description)); assertTrue(text.contains("候选区")); assertTrue(text.contains(source.url)); assertTrue(text.contains("每次排除一半候选区域"))
        listOf("EXPLANATION_SECRET", "REFERENCE_SECRET", "RUBRIC_SECRET", "answerIndex").forEach { assertFalse(payload.toString().contains(it)) }
        assertEquals("如何理解图中的箭头？", payload.getValue("message").jsonPrimitive.content.substringAfter("我的问题："))
    }
}
