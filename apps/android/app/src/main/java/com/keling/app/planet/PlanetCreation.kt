package com.keling.app.planet
import kotlinx.serialization.Serializable
import androidx.compose.runtime.Composable
import androidx.compose.material3.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
@Serializable data class PlanetCreation(val id:String,val status:String,val subject:String,val createdAt:String="",val updatedAt:String="",val jobToken:String?=null,val planet:PlanetRecord?=null,val draft:PlanetDraft?=null,val draftToken:String?=null,val input:GeneratePlanetInput?=null)
@Serializable data class PlanetCreations(val creations:List<PlanetCreation> = emptyList())
fun creationLabel(status:String)=when(status){"SUCCEEDED"->"已创建";"FAILED"->"创建失败";else->"星球创建中"}
@Composable fun PlanetCreationCard(item:PlanetCreation,retry:()->Unit){Card{Column(Modifier.fillMaxWidth().padding(16.dp)){Text(item.subject,style=MaterialTheme.typography.titleMedium);Text(creationLabel(item.status));if(item.status=="RUNNING")Text("后台正在生成，完成后即可进入。") else if(item.status=="FAILED")TextButton(onClick=retry){Text("重新生成")}}}}
