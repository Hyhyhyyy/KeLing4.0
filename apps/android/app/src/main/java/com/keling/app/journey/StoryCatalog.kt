package com.keling.app.journey

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class StoryCatalog(val version: Int, val scenes: List<StoryScene>)

@Serializable
data class StoryScene(val id: String, val paragraph: String, val paragraphHighlights: List<String>)

internal fun parseStoryCatalog(raw: String): StoryCatalog {
    val catalog = Json { ignoreUnknownKeys = true }.decodeFromString<StoryCatalog>(raw)
    require(catalog.version > 0 && catalog.scenes.isNotEmpty())
    require(catalog.scenes.map { it.id }.distinct().size == catalog.scenes.size)
    catalog.scenes.forEach { scene ->
        require(scene.id.isNotBlank() && scene.paragraph.isNotBlank())
        require('\n' !in scene.paragraph && '\r' !in scene.paragraph)
        require(scene.paragraphHighlights.isNotEmpty())
        require(scene.paragraphHighlights.all { it.isNotBlank() && scene.paragraph.contains(it) })
    }
    return catalog
}
