package com.keling.app.journey

import androidx.compose.ui.graphics.Color
import kotlinx.serialization.json.Json
import org.junit.Assert.*
import org.junit.Test

class StoryCatalogTest {
    private fun source() = javaClass.classLoader!!.getResourceAsStream("story/scenes.json")!!.bufferedReader().use { it.readText() }

    @Test fun packagedCatalogIncludesSourcesAndMatchedHighlights() {
        val catalog = parseStoryCatalog(source())
        assertEquals(6, catalog.version)
        assertEquals("world", catalog.scenes.first().id)
        assertEquals("return", catalog.scenes.last().id)
        assertTrue(catalog.scenes.map { it.id }.containsAll(listOf("vessel", "companion")))
        catalog.scenes.forEach {
            assertTrue(it.paragraph.contains("有道"))
            assertFalse(it.paragraph.contains("\n"))
            assertTrue(it.paragraphHighlights.isNotEmpty())
        }
    }

    @Test fun multiParagraphCopyIsRejected() {
        assertThrows(IllegalArgumentException::class.java) { parseStoryCatalog(source().replace("有道", "有道\\n")) }
    }

    @Test fun companionNameIsIntroducedOnceWithItsOwnSource() {
        val scenes = parseStoryCatalog(source()).scenes
        val companion = scenes.single { it.id == "companion" }.paragraph
        assertTrue(companion.contains("翾"))
        assertTrue(companion.contains("xuān"))
        assertTrue(companion.contains("说文解字"))
        assertTrue(companion.contains("小飞也"))
        assertEquals(1, scenes.count { it.paragraph.contains("xuān") })
        assertTrue(scenes.none { it.paragraph.contains("重明") })
    }

    @Test fun storyFollowsLearningFlowAndKeepsDecorativeLoreInTheGuide() {
        val lore = javaClass.classLoader!!.getResourceAsStream("story/lore.json")!!.bufferedReader().use {
            Json.decodeFromString<List<LoreEntry>>(it.readText())
        }
        val scenes = parseStoryCatalog(source()).scenes
        assertEquals(listOf("world", "vessel", "graph", "companion", "practice", "teachback", "review", "transfer", "notes", "planning", "timer", "return"), scenes.map { it.id })
        assertTrue(lore.map { it.term }.containsAll(listOf("青丘", "朏朏", "扶桑", "若木")))
        val opening = scenes.dropLast(1).joinToString(" ") { it.paragraph }
        listOf("青丘", "朏朏", "扶桑", "若木", "月兔").forEach { assertFalse(opening.contains(it)) }
        assertTrue(scenes.last().paragraph.contains("舱居陈设"))
        val byId = scenes.associate { it.id to it.paragraph }
        mapOf("world" to "yíng huán", "vessel" to "chá", "companion" to "xuān", "practice" to "qí yù", "transfer" to "yú", "notes" to "qì", "planning" to "yù", "timer" to "xī").forEach { (id, pronunciation) ->
            assertTrue("Missing pronunciation in $id", byId.getValue(id).contains(pronunciation))
        }
        assertTrue(byId.getValue("teachback").contains("自己的话"))
        assertTrue(byId.getValue("review").contains("具体句子"))
        assertTrue(byId.getValue("transfer").contains("已点亮"))
    }

    @Test fun emphasisKeepsReadableTextAndHandlesRepeatedOrPartialWords() {
        val value = highlightedStoryText("星槎来到星槎", listOf("星槎", "", "翾"), Color.White)
        assertEquals("星槎来到星槎", value.text)
        assertEquals(listOf(0, 4), value.spanStyles.map { it.start })
        assertEquals(listOf(2, 6), value.spanStyles.map { it.end })
        assertTrue(highlightedStoryText("星", listOf("星槎"), Color.White).spanStyles.isEmpty())
    }
}
