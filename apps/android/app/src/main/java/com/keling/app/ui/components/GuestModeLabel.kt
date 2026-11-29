package com.keling.app.ui.components

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalView
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.sp

@Composable fun rememberKeyboardVisible(): Boolean {
    val view = LocalView.current
    var visible by remember(view) { mutableStateOf(false) }
    DisposableEffect(view) {
        val observer = android.view.ViewTreeObserver.OnGlobalLayoutListener {
            visible = ViewCompat.getRootWindowInsets(view)?.isVisible(WindowInsetsCompat.Type.ime()) == true
        }
        view.viewTreeObserver.addOnGlobalLayoutListener(observer)
        observer.onGlobalLayout()
        onDispose { view.viewTreeObserver.removeOnGlobalLayoutListener(observer) }
    }
    return visible
}

@Composable fun GuestModeLabel(modifier: Modifier = Modifier) {
    StellarTheme {
        Text("游客模式", modifier, color = Color(0xFF52675F), style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp))
    }
}
