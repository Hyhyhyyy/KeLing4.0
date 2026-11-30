package com.keling.app.journey

import androidx.compose.ui.graphics.Color
import org.junit.Assert.*
import org.junit.Test

class StoryCatalogTest {
    private fun source() = javaClass.classLoader!!.getResourceAsStream("story/scenes.json")!!.bufferedReader().use { it.readText() }

    @Test fun packagedCatalogIncludesSourcesAndMatchedHighlights() {
        val catalog = parseStoryCatalog(source())
        assertEquals(3, catalog.version)
        assertEquals(listOf("world", "vessel", "companion", "return"), catalog.scenes.map { it.id })
        catalog.scenes.forEach {
            assertTrue(it.source.startsWith("《"))
            assertTrue(it.worldHighlights.isNotEmpty())
            assertTrue(it.functionHighlights.isNotEmpty())
        }
    }

    @Test fun insecureSourceLinksCannotEnterTheDialog() {
        assertThrows(IllegalArgumentException::class.java) { parseStoryCatalog(source().replace("https://", "javascript:")) }
    }

    @Test fun emphasisKeepsReadableTextAndHandlesRepeatedOrPartialWords() {
        val value = highlightedStoryText("星槎来到星槎", listOf("星槎", "", "重明"), Color.White)
        assertEquals("星槎来到星槎", value.text)
        assertEquals(listOf(0, 4), value.spanStyles.map { it.start })
        assertEquals(listOf(2, 6), value.spanStyles.map { it.end })
        assertTrue(highlightedStoryText("星", listOf("星槎"), Color.White).spanStyles.isEmpty())
    }
}
