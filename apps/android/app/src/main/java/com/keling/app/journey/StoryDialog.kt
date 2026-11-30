package com.keling.app.journey

import android.provider.Settings
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.keling.app.ui.components.*
import kotlinx.coroutines.delay

private val prologue=listOf(
 "欢迎来到瀛寰" to "瀛寰，是我们在星海中生活与探索的世界。这里有远方，也有归处。你可以从科学、历史、艺术，或任何感兴趣的主题出发。",
 "登上你的星槎" to "古人想象乘槎通往天河。如今的故事里，星槎载着我们远行，也安放日常。你可以在这里选择探索主题，在星图整理课程与资料，回到舱居布置自己的家。",
 "认识随航的重明" to "我叫重明，是你的 AI 探索伙伴。我的名字来自古书中的鸟，身体承接铸鸟的想象。你可以问我，也可以把理解讲给我听；遇到不确定的地方，我们一起核对资料。",
 "把见闻带回来" to "从一个问题开始，先看生成预览，再决定是否保存。用航记留下想法，在行迹回看自己的记录。探索可以继续，星槎也始终为生活留着位置。"
)
@Composable fun StoryDialog(onClose:()->Unit){
 val context=LocalContext.current
 val reduce=remember{Settings.Global.getFloat(context.contentResolver,Settings.Global.ANIMATOR_DURATION_SCALE,1f)==0f}
 var scene by remember{mutableIntStateOf(0)}
 val text=prologue[scene].second
 var count by remember(scene){mutableIntStateOf(if(reduce)text.length else 0)}
 var cursor by remember{mutableStateOf(true)}
 LaunchedEffect(scene,reduce){if(!reduce){while(count<text.length){delay(42);count++}}}
 LaunchedEffect(reduce){if(!reduce){while(true){delay(550);cursor=!cursor}}}
 Dialog(onDismissRequest=onClose,properties=DialogProperties(usePlatformDefaultWidth=false)){
  Surface(Modifier.fillMaxWidth(.94f).aspectRatio(1122f/1402f),color=Color(0xFF102D43),shape=androidx.compose.foundation.shape.RoundedCornerShape(18.dp)){
   Box{
    StellarArt("story_cockpit_mobile",null,Modifier.fillMaxSize(),ContentScale.FillBounds)
    Column(Modifier.fillMaxSize().padding(horizontal=28.dp,vertical=24.dp),horizontalAlignment=Alignment.CenterHorizontally){
     Text("序章 ${scene+1} / 4",color=Color(0xFF9CDACB),fontSize=14.sp)
     Text(prologue[scene].first,color=Color(0xFFFFF2D5),style=MaterialTheme.typography.headlineSmall,textAlign=TextAlign.Center,modifier=Modifier.padding(vertical=12.dp))
     Column(Modifier.weight(1f).verticalScroll(rememberScrollState())){
      Text(text.take(count)+if(cursor)"▏" else " ",color=Color(0xFFFFF2D5),fontSize=19.sp,lineHeight=31.sp)
     }
     Button(onClick={if(count<text.length)count=text.length else if(scene<3)scene++ else onClose()},colors=ButtonDefaults.buttonColors(containerColor=Color(0xFFF1CC7A),contentColor=Color(0xFF183B47)),modifier=Modifier.fillMaxWidth()){
      Text(if(count<text.length)"显示全文" else if(scene<3)"下一页" else "开始探索");StellarArrow(Modifier.size(28.dp))
     }
     Row(verticalAlignment=Alignment.CenterVertically){TextButton(onClick=onClose){Text("跳过介绍",color=Color(0xFFFFF2D5))};UsageGuideButton(dark=true)}
    }
   }
  }
 }
}
