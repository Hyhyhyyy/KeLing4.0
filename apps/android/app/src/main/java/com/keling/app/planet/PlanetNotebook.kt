package com.keling.app.planet

import androidx.compose.foundation.layout.*
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.ui.platform.LocalContext
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch
import com.keling.app.network.*
import kotlinx.serialization.Serializable

@Serializable data class PlanetNotebookEntry(val id:String,val kind:String,val title:String,val content:String,val createdAt:String)
@Serializable data class PlanetNotebook(val planetId:String,val courseId:String,val title:String,val entries:List<PlanetNotebookEntry> = emptyList(),val updatedAt:String)
@Serializable data class PlanetNotebookEvent(val id:String,val title:String,val content:String,val kind:String?=null)

fun planetAnswerText(q:PlanetQuestion,a:PlanetAnswer):String = a.text ?: (a.orderedIndices ?: a.selectedIndices ?: listOf(a.selectedIndex)).mapNotNull{q.options.getOrNull(it)}.joinToString(if(q.kind=="ordering")" → " else "、").ifBlank{"未填写"}
fun planetReferenceText(q:PlanetQuestion):String = q.referenceAnswer ?: q.acceptedAnswers?.joinToString(" / ") ?: (q.answerIndices ?: listOf(q.answerIndex)).mapNotNull{q.options.getOrNull(it)}.joinToString("、")
fun planetMistakes(planet:PlanetRecord):List<PlanetNotebookEntry> = planet.draft.regions.flatMap { region -> region.questions.mapNotNull { q ->
    val a=planet.progress.answers[q.id]
    if(a==null || a.correct || a.evaluation=="self_review") null else PlanetNotebookEntry("mistake:${q.id}","mistake",q.prompt,"我的答案：${planetAnswerText(q,a)}\n参考答案：${planetReferenceText(q)}\n解析：${q.explanation}",a.updatedAt)
} }

fun planetNotebookMarkdown(n:PlanetNotebook):String = "# ${n.title}\n\n"+n.entries.joinToString("\n\n"){"## ${it.title}\n${it.createdAt}\n\n${it.content}"}

@Composable fun PlanetNotebookPanel(vm:PlanetViewModel,planet:PlanetRecord,guest:Boolean) {
 val api=remember(vm){PlanetApi(vm.token)}
 val tutor by vm.tutor.state.collectAsStateWithLifecycle()
 val teaching by vm.teachback.state.collectAsStateWithLifecycle()
 var notebook by remember(planet.id){mutableStateOf<PlanetNotebook?>(null)}
 var error by remember(planet.id){mutableStateOf<String?>(null)}
 val scope=rememberCoroutineScope()
 var legacy by remember(planet.id){mutableStateOf<List<NoteData>>(emptyList())}
 var busy by remember(planet.id){mutableStateOf(false)}
 var supplement by remember(planet.id){mutableStateOf("")}
 val context=LocalContext.current
 val export=rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/markdown")){uri->if(uri!=null)try{context.contentResolver.openOutputStream(uri)?.bufferedWriter(Charsets.UTF_8)?.use{it.write(notebook?.let(::planetNotebookMarkdown).orEmpty())}}catch(_:Exception){error="导出未完成，请重试"}}
 var expanded by remember(planet.id){mutableStateOf(false)}
 var revision by remember(planet.id){mutableIntStateOf(0)}
 LaunchedEffect(planet.id,planet.updatedAt,tutor.conversations,teaching.sessions,revision){
   try { vm.tutor.syncNotebook(); notebook=api.notebook(planet.id);error=null } catch(e:CancellationException){throw e}catch(_:Exception){error="笔记尚未同步，已有学习记录保留，请重试"}
 }

 Card { Column(Modifier.fillMaxWidth().padding(16.dp),verticalArrangement=Arrangement.spacedBy(8.dp)){
   Text("智能学习笔记",style=MaterialTheme.typography.titleLarge)
   Text("自动汇集本星球的错题与星芽对话，保留原文供复习核对。")
   TextButton(onClick={expanded=!expanded}){Text(if(expanded)"收起笔记" else "查看本星球笔记")}
   if(expanded){
     val entries=notebook?.entries.orEmpty()
     if(entries.isEmpty())Text("完成练习或与星芽交流后，这里会自动留下记录。")
     entries.forEach{e->Text(e.title,style=MaterialTheme.typography.titleMedium);SelectionContainer{Text(e.content)}}
     error?.let{Text(it,color=MaterialTheme.colorScheme.error)}
     TextButton(onClick={revision++}){Text("同步笔记")}
     TextButton(enabled=notebook!=null,onClick={export.launch("星球学习笔记.md")}){Text("导出本星球笔记")}
     OutlinedTextField(supplement,{supplement=it.take(4000)},label={Text("补充理解或纠正记录")},modifier=Modifier.fillMaxWidth())
     Button(enabled=!busy && supplement.isNotBlank(),onClick={scope.launch{busy=true;try{api.saveTutorNotebook(planet.id,PlanetNotebookEvent(java.util.UUID.randomUUID().toString(),"我的补充",supplement,"supplement"));supplement="";revision++}catch(e:CancellationException){throw e}catch(_:Exception){error="补充未保存，文字已保留"}finally{busy=false}}}){Text("保存到本星球")}

     TextButton(enabled=!busy,onClick={scope.launch{busy=true;try{legacy=WorkspaceApi().notes(vm.token).notes.orEmpty()}catch(e:CancellationException){throw e}catch(_:Exception){error="历史笔记读取失败"}finally{busy=false}}}){Text("关联历史笔记")}
     legacy.forEach{note->OutlinedButton(enabled=!busy,onClick={scope.launch{busy=true;try{notebook=api.importNotebook(planet.id,note);legacy=legacy.filterNot{it.id==note.id};error=null}catch(e:CancellationException){throw e}catch(_:Exception){error="关联未成功，原笔记保留"}finally{busy=false}}}){Text("导入：${note.title}")}}

   }
 } }
}
