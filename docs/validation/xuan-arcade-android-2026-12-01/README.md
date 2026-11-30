# Android 翾入口与跑酷验收

2026-12-01，既有独立 Android 34 AVD `emulator-5584`，安装 4.8.0 / code 45 调试 APK。保留 AVD 数据、FLAG_SECURE，未登录真实账号、未发送 AI 请求。没有截图像素验收。

最终 `scripts/android-check.ps1 -Lint` 完成，BUILD SUCCESSFUL（1m39s）。前两次 lint 将 Compose remember 返回值追踪为泛型 T，不能识别已注解的桥方法；最终注册处直接实例化 JVM public 的 RunnerBridge，方法使用 JavascriptInterface 注解，无泛化抑制。

- `before-story.xml` 无翾入口；故事关闭后 `after-story.xml` 有入口和首次提示。此设备不是清空数据的新安装，未声称覆盖所有升级路径。
- `ask-overlay.xml` 为问翾弹层，`ask-return.xml` 返回原课程页面。没有真实生成任务在途，因此“生成中玩耍继续保留任务”本次为代码结构保证，未作真实模型端到端验证。
- `webview-initial.json` 记录真实本地 WebView URL、Canvas 和资源请求；`image-decode.json` 三张图片均成功解码为 1254×1254。资源仅精确允许本地 arcade 与三张 stellar 图片。
- `paused.json` 为实际本局暂停；`tap-resume.json` 记录通过 adb 点击继续、再点击跑道后收到一个 pointerdown，随后暂停。共享引擎实际跳跃逻辑另由主线程引擎/HTML测试覆盖，这里未读取私有引擎状态或声称有截图证据。
- `background.json` 为真实 Home 后 WebView `hidden=true`，状态已暂停、按钮继续。返回应用后可以退出游戏并打开问翾。
- `guest-settled.xml` 记录自然终局 0 分、0 结晶，由真实 JS finish 到 Native 完成；开始新局和再次暂停成功。正分实玩奖励未取得；GuestArcadeTest 独立验证每 5 分 1 结晶、每局最多 3、每日最多 10、重复局幂等和访客隔离。游客日期使用 Asia/Shanghai。
- 没有真实登录账号结算、网络故障注入或实体手机测试。结算失败保留原 payload 和 runId，准备失败保留 requestId，可用界面重试；本次未模拟线上网络失败。

`secure-window.txt` 留存 SECURE 标志，`installed-version.txt` 留存版本。测试后移除本次 9223 转发、关闭专用模拟器，未清除应用或 AVD 数据。
