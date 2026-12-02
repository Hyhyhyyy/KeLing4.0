package com.keling.app.ui.components

import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.text.AnnotatedString
import com.keling.app.journey.highlightedStoryText

/** Emphasis is applied only to authored explanations, never user notes or AI output. */
@Composable
fun readableCopy(value: String): AnnotatedString = highlightedStoryText(
    value,
    listOf("课灵", "星舰", "星芽", "培育温室", "笔记", "我的", "家园", "课程", "资料", "笔记", "提问", "讲解", "计时", "保存", "预览", "确认", "核对", "删除", "退出", "API Key"),
    MaterialTheme.colorScheme.primary
)
