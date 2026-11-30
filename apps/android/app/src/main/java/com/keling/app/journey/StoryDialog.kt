package com.keling.app.journey

import android.content.Context
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import com.keling.app.ui.components.StellarArrow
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
private val StoryInk = Color(0xFFFFF2D5)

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
    val finishStory = { XuanIntroduction.storyClosed = true; context.getSharedPreferences("xuan-introduction", 0).edit().putBoolean("story-closed", true).apply(); onClose() }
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
    var count by remember(scene?.id) { mutableIntStateOf(if (reduceMotion) scene?.paragraph?.length ?: 0 else 0) }
    val scroll = rememberScrollState()
    LaunchedEffect(scene?.id, reduceMotion) {
        scroll.scrollTo(0)
        val length = scene?.paragraph?.length ?: 0
        if (reduceMotion) count = length
        else while (count < length) { delay(32); count++ }
    }
    Dialog(onDismissRequest = finishStory, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxWidth(.94f).aspectRatio(1122f / 1402f), color = Color(0xFF102D43), shape = RoundedCornerShape(18.dp)) {
            Box {
                StellarArt("story_cockpit_mobile", null, Modifier.fillMaxSize(), ContentScale.FillBounds)
                Column(Modifier.fillMaxSize().padding(horizontal = 28.dp, vertical = 24.dp)) {
                    if (scene == null) {
                        Text("暂时无法读取故事介绍，请先继续使用应用。", color = StoryInk, modifier = Modifier.weight(1f))
                        Button(onClick = finishStory) { Text("继续使用") }
                    } else {
                        Column(Modifier.weight(1f).verticalScroll(scroll).padding(vertical = 12.dp)) {
                            Text(
                                highlightedStoryText(scene.paragraph.take(count), scene.paragraphHighlights, StoryGold),
                                color = StoryInk, fontSize = 19.sp, lineHeight = 32.sp,
                                modifier = Modifier.clearAndSetSemantics { text = AnnotatedString(scene.paragraph) }
                            )
                        }
                        if (count < scene.paragraph.length) TextButton(onClick = { count = scene.paragraph.length }, modifier = Modifier.fillMaxWidth()) { Text("显示全文", color = StoryMint) }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            if (index > 0) OutlinedButton(onClick = { index-- }, modifier = Modifier.weight(1f)) { Text("上一页", color = StoryInk) }
                            Button(onClick = { if (index < scenes.lastIndex) index++ else finishStory() }, modifier = Modifier.weight(1f), colors = ButtonDefaults.buttonColors(containerColor = StoryGold, contentColor = Color(0xFF183B47))) {
                                Text(if (index < scenes.lastIndex) "继续航行" else "开始探索")
                                StellarArrow(Modifier.size(28.dp))
                            }
                        }
                        TextButton(onClick = finishStory, modifier = Modifier.fillMaxWidth()) { Text("跳过介绍", color = StoryInk) }
                    }
                }
            }
        }
    }
}
