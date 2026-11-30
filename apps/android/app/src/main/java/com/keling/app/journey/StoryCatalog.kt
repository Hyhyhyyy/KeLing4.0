package com.keling.app.journey

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class StoryCatalog(val version: Int, val scenes: List<StoryScene>)

@Serializable
data class StoryScene(
    val id: String,
    val title: String,
    val source: String,
    val quote: String,
    val sourceUrl: String,
    val world: String,
    val worldHighlights: List<String>,
    val function: String,
    val functionHighlights: List<String>
)

internal fun parseStoryCatalog(raw: String): StoryCatalog {
    val catalog = Json { ignoreUnknownKeys = true }.decodeFromString<StoryCatalog>(raw)
    require(catalog.version > 0 && catalog.scenes.isNotEmpty())
    require(catalog.scenes.map { it.id }.distinct().size == catalog.scenes.size)
    catalog.scenes.forEach { scene ->
        require(listOf(scene.id, scene.title, scene.source, scene.quote, scene.world, scene.function).all { it.isNotBlank() })
        require(scene.sourceUrl.startsWith("https://"))
        require(scene.worldHighlights.all { it.isNotBlank() && scene.world.contains(it) })
        require(scene.functionHighlights.all { it.isNotBlank() && scene.function.contains(it) })
    }
    return catalog
}
