package com.keling.app.planet

import android.graphics.Paint
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.core.content.res.ResourcesCompat
import com.keling.app.R
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

@Composable internal fun PlanetQuestionMediaPanel(question: PlanetQuestion, research: PlanetResearch?) {
    val uri = LocalUriHandler.current
    val links = remember(question.materials, question.practiceResearch, research) { planetQuestionLinks(question, research) }
    val diagram = question.materials?.diagram?.takeIf { it.isSafe() }
    var enlarged by remember(question.id) { mutableStateOf(false) }
    var description by remember(question.id) { mutableStateOf(false) }
    links.forEach { link -> OutlinedCard { Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(link.label, style = MaterialTheme.typography.titleSmall)
        Text(link.excerpt, style = MaterialTheme.typography.bodyMedium)
        TextButton(onClick = { runCatching { uri.openUri(link.url) } }) { Text("打开题面原文") }
    } } }
    if (diagram != null) {
        Text(diagram.title, style = MaterialTheme.typography.titleSmall)
        PlanetDiagramCanvas(diagram, Modifier.fillMaxWidth().aspectRatio(600f / 360f))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            TextButton(onClick = { enlarged = true }) { Text("放大图示") }
            TextButton(onClick = { description = !description }) { Text(if (description) "收起图示文字" else "图示文字") }
        }
        if (description) Text(diagram.description, style = MaterialTheme.typography.bodyMedium)
    } else if (question.materials?.diagram != null) Text("图示暂无法显示", color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
    if (enlarged && diagram != null) Dialog(onDismissRequest = { enlarged = false }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxWidth().padding(12.dp), shape = MaterialTheme.shapes.large) {
            Column(Modifier.padding(16.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(diagram.title, style = MaterialTheme.typography.titleLarge)
                Box(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState())) { PlanetDiagramCanvas(diagram, Modifier.width(720.dp).height(432.dp)) }
                Text(diagram.description)
                TextButton(onClick = { enlarged = false }) { Text("返回题目") }
            }
        }
    }
}

@Composable private fun PlanetDiagramCanvas(diagram: PlanetQuestionDiagram, modifier: Modifier) {
    val context = LocalContext.current
    val typeface = remember(context) { ResourcesCompat.getFont(context, R.font.stzhongs) }
    val paint = remember(typeface) { Paint(Paint.ANTI_ALIAS_FLAG).apply { this.typeface = typeface } }
    Canvas(modifier.background(Color(0xFFFFF6DF)).semantics { contentDescription = diagram.description }) {
        val canvas = drawContext.canvas.nativeCanvas
        canvas.save(); canvas.scale(size.width / 600f, size.height / 360f); canvas.clipRect(0f, 0f, 600f, 360f)
        diagram.elements.forEach { e ->
            paint.color = planetDiagramColors.getValue(e.tone).toInt(); paint.strokeWidth = 3f; paint.style = Paint.Style.FILL
            when (e.kind) {
                "rect" -> canvas.drawRect(e.x!!, e.y!!, e.x + e.width!!, e.y + e.height!!, paint)
                "ellipse" -> canvas.drawOval(e.cx!! - e.rx!!, e.cy!! - e.ry!!, e.cx + e.rx, e.cy + e.ry, paint)
                "line" -> {
                    canvas.drawLine(e.x1!!, e.y1!!, e.x2!!, e.y2!!, paint)
                    if (e.arrow == true && (e.x1 != e.x2 || e.y1 != e.y2)) {
                        val angle = atan2((e.y2 - e.y1).toDouble(), (e.x2 - e.x1).toDouble())
                        listOf(-0.5, 0.5).forEach { offset -> canvas.drawLine(e.x2, e.y2, e.x2 - (12 * cos(angle + offset)).toFloat(), e.y2 - (12 * sin(angle + offset)).toFloat(), paint) }
                    }
                }
                "polyline" -> {
                    paint.style = Paint.Style.STROKE
                    val path = android.graphics.Path(); e.points!!.forEachIndexed { index, point -> if (index == 0) path.moveTo(point.x, point.y) else path.lineTo(point.x, point.y) }
                    if (e.closed == true) path.close(); canvas.drawPath(path, paint)
                }
                "text" -> {
                    paint.textSize = planetDiagramTextSizes.getValue(e.size!!)
                    paint.textAlign = when (e.align) { "middle" -> Paint.Align.CENTER; "end" -> Paint.Align.RIGHT; else -> Paint.Align.LEFT }
                    canvas.drawText(e.text!!, e.x!!, e.y!!, paint)
                }
            }
        }
        canvas.restore()
    }
}
