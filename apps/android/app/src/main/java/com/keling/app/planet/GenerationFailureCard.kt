package com.keling.app.planet

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.keling.app.network.*

@Composable internal fun GenerationFailureCard(value: GenerationFailure, warning: Boolean = false, generation: Boolean = true) {
    val safe = if (value.origin == "client") clientGenerationFailure(value.code) else generationFailure(value.code, value.stage, value.reasons)
    val heading = when {
        warning && safe.stage in setOf("artwork", "visual_prepare") -> "专属形象暂未生成"
        warning -> "生成提醒"
        !generation -> "操作未完成"
        safe.origin == "client" && safe.category == "network" -> "连接暂未完成"
        safe.origin == "client" -> "等待暂未完成"
        safe.stage != null -> "${generationStageLabels.getValue(safe.stage)}未完成"
        else -> "生成未完成"
    }
    Card(colors = CardDefaults.cardColors(containerColor = if (warning) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.errorContainer)) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(heading, style = MaterialTheme.typography.titleMedium)
            Text(safe.message, style = MaterialTheme.typography.bodyLarge)
            Text(safe.suggestion, style = MaterialTheme.typography.bodyMedium)
        }
    }
}
