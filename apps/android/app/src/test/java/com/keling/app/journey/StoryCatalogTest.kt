package com.keling.app.journey

import androidx.compose.ui.graphics.Color
import kotlinx.serialization.json.Json
import org.junit.Assert.*
import org.junit.Test

class StoryCatalogTest {
    private fun source() = javaClass.classLoader!!.getResourceAsStream("story/scenes.json")!!.bufferedReader().use { it.readText() }

    @Test fun packagedCatalogIncludesSourcesAndMatchedHighlights() {
        val catalog = parseStoryCatalog(source())
        assertEquals(7, catalog.version)
        assertEquals("world", catalog.scenes.first().id)
        assertEquals("return", catalog.scenes.last().id)
        assertTrue(catalog.scenes.map { it.id }.containsAll(listOf("vessel", "companion")))
        catalog.scenes.forEach {
            assertFalse(it.paragraph.contains("有道"))
            assertFalse(it.paragraph.contains("\n"))
            assertTrue(it.paragraphHighlights.isNotEmpty())
        }
    }

    @Test fun multiParagraphCopyIsRejected() {
        assertThrows(IllegalArgumentException::class.java) { parseStoryCatalog(source().replace("课灵", "课灵\\n")) }
    }

    @Test fun originalKelingStoryHasNoClassicalCatalog() {
        val scenes = parseStoryCatalog(source()).scenes
        assertEquals(listOf("world", "companion", "vessel", "return"), scenes.map { it.id })
        assertTrue(scenes.first().paragraph.contains("课灵"))
        assertTrue(scenes.first().paragraph.contains("星芽"))
        val lore = javaClass.classLoader!!.getResourceAsStream("story/lore.json")!!.bufferedReader().use { Json.decodeFromString<List<LoreEntry>>(it.readText()) }
        assertTrue(lore.isEmpty())
    }

    @Test fun emphasisKeepsReadableTextAndHandlesRepeatedOrPartialWords() {
        val value = highlightedStoryText("星舰来到星舰", listOf("星舰", "", "星芽"), Color.White)
        assertEquals("星舰来到星舰", value.text)
        assertEquals(listOf(0, 4), value.spanStyles.map { it.start })
        assertEquals(listOf(2, 6), value.spanStyles.map { it.end })
        assertTrue(highlightedStoryText("星", listOf("星舰"), Color.White).spanStyles.isEmpty())
    }
}
