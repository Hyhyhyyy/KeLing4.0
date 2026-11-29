# Android 4.6.1 热修候选核验

2026-11-30，**4.6.1-media-rc2 / code 39**。仅更新 Android 版本元数据与 `ARTWORK_CONTENT_REJECTED` 固定提示；原教学、附件、练习和记录逻辑不变。设置页继续读取 `BuildConfig.VERSION_NAME`，不另写版本常量。

新增图片审核失败文案：“生成图片与主题主体、图形或无文字要求不符。”建议：“请重试，或补充主体与外形要求。”类别为 `review`、可重试。新增两项测试覆盖固定提示防注入、外层 warnings、HTTP 失败和后台 FAILED 轮询。全部 38 项生成失败映射已与共享表逐项核对。

`testDebugUnitTest` **200/200**；`assembleDebug`、`lintDebug` 成功，lint **0 错误 / 40 警告**。日志仅在 `.cache/media-rc2-android-20261130/final-build.log`，SHA-256 `167b231fda51b95e711a79562e4a3f479d87e7524c9d7d0a7e558b8ed3654178`。未复制 `.log` 到文档目录。

冻结 APK：`apps/android/app/build/teaching-media-proof/rc2-final/keling-4.6.1-media-rc2.apk`，**85,536,483 字节**。SHA-256：`30b5e246c9f17fad9303cce2b0a005c77534bed991929893024f2881ec956a1d`；同目录 `.apk.sha256` 已生成。

Manifest 已核为 code39 / 4.6.1-media-rc2。签名证书 SHA-256：`e7b4d86c7a02fb6bb1d21215c393b347d2d67652e5e45dfbe3a3d6c66b7c67a3`，沿用原 Android Debug 证书，不是应用商店正式签名。5 个图谱文件、70 张星际图及 2 份星际 JSON、华文中宋字体与原资源逐字节一致。DEX 已包含新增错误码；DEX/ZIP 无测试 Activity、FixtureService、夹具数据和本地 10.0.2.2 接口，正式 HTTPS 接口存在。

前一 code38 冻结包保持原 SHA-256 `19e43db35f42a0227a3676cdecd0fc05dfd9927d8aa2709f8f93fb5003604494`。本轮未启动模拟器、未重跑界面夹具、未调用模型或生产接口，也未上传发布；之前的[附件与简图手机证据](teaching-media-android-2026-11-30.md)仍按原版本和夹具范围解释，不冒充 code39 的线上实测。服务端 PDF、教学输出修复、图片实际审核的验证由主线程分别归档。

完整机器可读结果见 [核验 JSON](teaching-media-android-rc2-2026-11-30.json)。
