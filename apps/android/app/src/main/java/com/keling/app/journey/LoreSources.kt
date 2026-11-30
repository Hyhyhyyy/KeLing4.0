package com.keling.app.journey

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class LoreEntry(val term: String, val source: String, val quote: String, val sourceUrl: String, val meaning: String, val adaptation: String)

@Composable
fun LoreSources(names: List<String>) {
    val context = LocalContext.current
    val uri = LocalUriHandler.current
    val catalog = remember(context) {
        runCatching { context.assets.open("story/lore.json").bufferedReader().use { Json.decodeFromString<List<LoreEntry>>(it.readText()) } }.getOrDefault(emptyList())
    }
    val entries = catalog.filter { entry -> names.any { it.contains(entry.term) } }
    var expanded by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf(false) }
    if (entries.isNotEmpty()) Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedButton(onClick = { expanded = !expanded }, modifier = Modifier.fillMaxWidth()) {
            Text(if (expanded) "收起装扮典据" else "装扮名字从哪里来？查看典据")
        }
        if (expanded) entries.forEach { entry ->
            Card {
                Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(entry.term, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text("${entry.source}有道：“${entry.quote}”", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                    Text("原文意思：${entry.meaning}")
                    Text("应用中的演绎：${entry.adaptation}")
                    TextButton(onClick = { error = !entry.sourceUrl.startsWith("https://") || runCatching { uri.openUri(entry.sourceUrl) }.isFailure }) { Text("查看典籍原文 ↗") }
                }
            }
        }
        if (error) Text("无法打开来源，请在使用指南中查看典据。", color = MaterialTheme.colorScheme.error)
    }
}
