package com.keling.app.journey

import android.content.Context
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.text
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.keling.app.ui.components.StellarArt
import kotlinx.coroutines.delay

private val StoryGold = Color(0xFFF1CC7A)
private val StoryMint = Color(0xFF9FE8D4)
private val StoryInk = Color(0xFFFFF2E2)

internal fun highlightedStoryText(value: String, highlights: List<String>, color: Color): AnnotatedString = buildAnnotatedString {
    append(value)
    highlights.filter { it.isNotEmpty() }.forEach { phrase ->
        var start = value.indexOf(phrase)
        while (start >= 0) {
            addStyle(SpanStyle(color = color, fontWeight = FontWeight.Bold), start, start + phrase.length)
            start = value.indexOf(phrase, start + phrase.length)
        }
    }
}

@Composable
fun StoryDialog(onClose: () -> Unit) {
    val context = LocalContext.current
    val uri = LocalUriHandler.current
    val catalog = remember(context) {
        runCatching { context.assets.open("story/scenes.json").bufferedReader().use { parseStoryCatalog(it.readText()) } }.getOrNull()
    }
    val reduceMotion = remember(context) {
        val accessibility = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
        accessibility?.isEnabled == true || runCatching {
            Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
        }.getOrDefault(true)
    }
    var index by rememberSaveable { mutableIntStateOf(0) }
    val scenes = catalog?.scenes.orEmpty()
    val scene = scenes.getOrNull(index)
    var count by remember(scene?.id) { mutableIntStateOf(if (reduceMotion) scene?.world?.length ?: 0 else 0) }
    var sourceError by remember(scene?.id) { mutableStateOf(false) }
    val scroll = rememberScrollState()
    LaunchedEffect(scene?.id, reduceMotion) {
        scroll.scrollTo(0)
        val length = scene?.world?.length ?: 0
        if (reduceMotion) count = length
        else while (count < length) { delay(32); count++ }
    }
    Dialog(onDismissRequest = onClose, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxWidth(.96f).fillMaxHeight(.94f), color = Color(0xFF102D43), shape = RoundedCornerShape(18.dp)) {
            Box {
                StellarArt("story_cockpit_mobile", null, Modifier.fillMaxSize(), ContentScale.Crop)
                Column(Modifier.fillMaxSize().background(Color(0xBF08212D)).padding(18.dp)) {
                    if (scene == null) {
                        Text("暂时无法读取故事介绍，请先继续使用应用。", color = StoryInk, modifier = Modifier.weight(1f))
                        Button(onClick = onClose) { Text("继续使用") }
                    } else {
                        Text("序章 ${index + 1} / ${scenes.size}", color = StoryMint, style = MaterialTheme.typography.labelLarge)
                        Column(Modifier.weight(1f).verticalScroll(scroll).padding(vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                            Text(scene.title, color = StoryInk, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                            Text("典籍有言", color = StoryGold, style = MaterialTheme.typography.labelLarge)
                            Text("${scene.source}有道：“${scene.quote}”", color = StoryGold, fontWeight = FontWeight.Bold, fontSize = 18.sp, lineHeight = 29.sp)
                            TextButton(onClick = { sourceError = runCatching { uri.openUri(scene.sourceUrl) }.isFailure }, contentPadding = PaddingValues(0.dp)) {
                                Text("查看典籍原文 ↗", color = StoryGold)
                            }
                            if (sourceError) Text("无法打开浏览器，请在使用指南中查看来源。", color = StoryInk)
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text("瀛寰新篇", color = StoryMint, style = MaterialTheme.typography.labelLarge)
                                Text("原创演绎", color = StoryInk.copy(alpha = .8f), style = MaterialTheme.typography.labelSmall)
                            }
                            Text(
                                highlightedStoryText(scene.world.take(count), scene.worldHighlights, StoryGold),
                                color = StoryInk, fontSize = 18.sp, lineHeight = 29.sp,
                                modifier = Modifier.clearAndSetSemantics { text = AnnotatedString(scene.world) }
                            )
                            if (count < scene.world.length) TextButton(onClick = { count = scene.world.length }, contentPadding = PaddingValues(0.dp)) { Text("显示完整故事", color = StoryMint) }
                            Surface(color = Color(0xED102F3B), shape = RoundedCornerShape(12.dp)) {
                                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text("此间可做", color = StoryMint, fontWeight = FontWeight.Bold)
                                    Text(highlightedStoryText(scene.function, scene.functionHighlights, StoryMint), color = StoryInk, fontSize = 17.sp, lineHeight = 28.sp)
                                }
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            if (index > 0) OutlinedButton(onClick = { index-- }, modifier = Modifier.weight(1f)) { Text("上一页", color = StoryInk) }
                            Button(onClick = { if (index < scenes.lastIndex) index++ else onClose() }, modifier = Modifier.weight(1f), colors = ButtonDefaults.buttonColors(containerColor = StoryGold, contentColor = Color(0xFF183B47))) {
                                Text(if (index < scenes.lastIndex) "下一页" else "开始探索")
                            }
                        }
                        TextButton(onClick = onClose, modifier = Modifier.fillMaxWidth()) { Text("跳过介绍", color = StoryInk) }
                    }
                }
            }
        }
    }
}
