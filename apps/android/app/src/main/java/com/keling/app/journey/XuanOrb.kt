package com.keling.app.journey

import android.annotation.SuppressLint
import android.webkit.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.clickable
import androidx.compose.material3.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.*
import com.keling.app.ui.components.StellarArt
import com.keling.app.network.*
import io.ktor.client.request.*
import io.ktor.client.statement.bodyAsText
import io.ktor.http.*
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeout
import org.json.JSONObject
import java.util.UUID
import java.io.ByteArrayInputStream

internal object XuanIntroduction { var storyClosed by mutableStateOf(false) }

@Composable fun XuanOrb(accountId: String, token: String, modifier: Modifier = Modifier, hasPriorJourney: Boolean = false) {
    var menu by remember(token) { mutableStateOf(false) }
    var mode by remember(token) { mutableStateOf("") }
    var generation by remember(token) { mutableIntStateOf(0) }
    val preferences = LocalContext.current.getSharedPreferences("xuan-introduction", 0)
    var guided by remember { mutableStateOf(preferences.getBoolean("orb-seen", false)) }
    val introduced = XuanIntroduction.storyClosed || preferences.getBoolean("story-closed", false) || guided || hasPriorJourney
    if (!introduced) return
    Box(modifier) {
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            if (!guided) {
                Surface(shape = androidx.compose.foundation.shape.RoundedCornerShape(12.dp), tonalElevation = 6.dp) {
                    Text("点星芽，问一问或跑一程", Modifier.padding(10.dp), style = MaterialTheme.typography.labelSmall)
                }
                StellarArt("navigation_arrow", null, Modifier.size(40.dp))
            }
            StellarArt("xuan_orb", "星芽：问星芽或跑酷", Modifier.size(60.dp).clickable { menu = true; guided = true; preferences.edit().putBoolean("orb-seen", true).apply() })
        }
        DropdownMenu(menu, { menu = false }) {
            DropdownMenuItem(text = { Text("问星芽") }, onClick = { menu = false; mode = "ask" })
            DropdownMenuItem(text = { Text("星芽跑酷") }, onClick = { menu = false; mode = "runner" })
        }
    }
    if (mode.isNotEmpty()) Dialog(onDismissRequest = { mode = "" }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxWidth(.96f).fillMaxHeight(.9f)) {
            if (mode == "ask") com.keling.app.ui.screens.ai.StellarAssistantScreen(accountId, token,
                onBack = { mode = "" }, onPlanning = { mode = "" }, onNotebook = { mode = "" })
            else key(generation) { RunnerWindow(token, restart = { generation++ }) { mode = "" } }
        }
    }
}

internal class RunnerBridge(val readyAction: () -> Unit, val finishAction: (String) -> Unit) {
    @JavascriptInterface fun ready() = readyAction()
    @JavascriptInterface fun finish(value: String) { if (value.length <= 500_000) finishAction(value) }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable private fun RunnerWindow(token: String, restart: () -> Unit, close: () -> Unit) {
    val scope = rememberCoroutineScope()
    var web by remember { mutableStateOf<WebView?>(null) }
    var status by remember { mutableStateOf("正在准备跑酷 · 可赢取钻石（结晶）") }
    var runId by remember { mutableStateOf<String?>(null) }
    var finishing by remember { mutableStateOf(false) }
    var pendingFinish by remember { mutableStateOf<String?>(null) }
    val requestId = remember { UUID.randomUUID().toString() }
    var preparing by remember { mutableStateOf(false) }
    var prepareFailed by remember { mutableStateOf(false) }
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    val bridge: RunnerBridge = remember(token) { RunnerBridge({ scope.launch {
        if (preparing || runId != null) return@launch
        preparing = true; prepareFailed = false
        try {
            if (GuestWorkspaces.find(token) != null) {
                val id = requestId; runId = id
                val config = JSONObject().put("runId", id).put("seed", kotlin.random.Random.nextInt(1, Int.MAX_VALUE)).put("maxTicks", 18000).put("version", 1).put("kind", "runner")
                web?.evaluateJavascript("window.XuanRunner.start($config)", null); status = "点击跳跃 · 游客结晶仅本次试用有效"
                return@launch
            }
            val response = withTimeout(30_000) { KelingHttpClient.client.post(ApiConfig.actualBaseUrl + "/arcade/runs") {
                bearerAuth(token); contentType(ContentType.Application.Json)
                setBody(JSONObject().put("kind", "runner").put("clientRequestId", requestId).toString())
            } }
            check(response.status.value in 200..299)
            val config = JSONObject(response.bodyAsText()); runId = config.getString("runId")
            web?.evaluateJavascript("window.XuanRunner.start($config)", null); status = "点击游戏区域跳跃"
        } catch (_: Exception) { status = "未能开始，请重试准备。"; prepareFailed = true }
        finally { preparing = false }
    } }, { raw -> scope.launch {
        val id = runId ?: return@launch
        if (finishing) return@launch
        finishing = true
        pendingFinish = raw
        try {
            val body = JSONObject(raw)
            GuestWorkspaces.find(token)?.let { guest ->
                val score = body.getInt("score").coerceAtLeast(0)
                val reward = guest.grantArcadeReward(id, score)
                status = "本次得分 $score · 获得 $reward 结晶 · 仅本次试用有效"; pendingFinish = null
                return@launch
            }
            val clean = JSONObject().put("ticks", body.getInt("ticks")).put("inputs", body.getJSONArray("inputs"))
            val response = withTimeout(30_000) { KelingHttpClient.client.post(ApiConfig.actualBaseUrl + "/arcade/runs/$id/finish") {
                bearerAuth(token); contentType(ContentType.Application.Json); setBody(clean.toString())
            } }
            check(response.status.value in 200..299)
            val result = JSONObject(response.bodyAsText())
            status = "本次得分 ${result.getInt("score")} · 获得 ${result.getInt("crystalsGranted")} 结晶"
            pendingFinish = null
        } catch (_: Exception) { status = "结算未完成，请保留本局重试。"; finishing = false }
    } }) }
    DisposableEffect(lifecycle) {
        val observer = LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_STOP) web?.evaluateJavascript("window.XuanRunner?.pause()", null) }
        lifecycle.addObserver(observer)
        onDispose { lifecycle.removeObserver(observer); web?.evaluateJavascript("window.XuanRunner?.pause()", null); web?.removeJavascriptInterface("XuanNative"); web?.destroy(); web = null }
    }
    Column(Modifier.fillMaxSize()) {
        Row { TextButton(onClick = close) { Text("返回") }; Text(status, Modifier.padding(12.dp)) }
        Row {
            if (prepareFailed) TextButton(onClick = bridge::ready, enabled = !preparing) { Text("重试准备") }
            TextButton(onClick = restart, enabled = pendingFinish == null) { Text("开始新局") }
            if (pendingFinish != null && !finishing) TextButton(onClick = { pendingFinish?.let(bridge::finish) }) { Text("重试结算") }
        }
        AndroidView(modifier = Modifier.weight(1f).fillMaxWidth(), factory = { context -> WebView(context).apply {
            web = this; settings.javaScriptEnabled = true; settings.allowFileAccess = false; settings.allowContentAccess = false
            settings.blockNetworkLoads = true; addJavascriptInterface(RunnerBridge(bridge.readyAction, bridge.finishAction), "XuanNative")
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
                    val uri = request.url; val path = uri.path.orEmpty().removePrefix("/assets/")
                    val permitted = path in setOf("arcade/index.html", "arcade/runner.js", "stellar/xuan_orb.webp", "stellar/runner_meteor.webp", "stellar/runner_spikes.webp")
                    if (uri.scheme != "https" || uri.host != "appassets.androidplatform.net" || !permitted) return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(byteArrayOf()))
                    return try { WebResourceResponse(if (path.endsWith(".js")) "application/javascript" else if(path.endsWith(".webp")) "image/webp" else "text/html", "utf-8", context.assets.open(path)) } catch (_: Exception) { WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(byteArrayOf())) }
                }
            }
            loadUrl("https://appassets.androidplatform.net/assets/arcade/index.html")
        } })
    }
}
