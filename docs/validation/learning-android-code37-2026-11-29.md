# Android code 37 版本重包

此文记录的是未发布的历史候选 `90bd80d4…`。用户随后追加具体失败原因，本候选保留追溯，已由 [rc2-final 最终包](learning-android-code37-final-2026-11-29.md) 替代；两个文件使用同一未发布版本号，发布应使用最终包的路径与哈希。

最终包的生产只读回看现已完成、专用 AVD5584 已关闭，见 [最终生产验收](learning-android-production-2026-11-30.md)。

4.5.1-learning-rc2 / versionCode 37 仅跟随主线程更新发布版本，Android 业务逻辑和共享图谱没有新增改动。此前 [code 36 的 178 项测试与本机验证](learning-android-2026-11-29.md)、[code 36 生产计时与图谱回读](learning-android-production-2026-11-29.md) 保留原范围，不改写为 code 37 证据。

本次 `assembleDebug lintDebug --max-workers=2 --no-daemon` 成功，用时 3 分 25 秒，48 个任务中 19 个执行、29 个无需重跑。没有重复运行无业务变化的 178 项测试；包验证 JSON 中的测试数明确取自既有 code 36 业务测试结果。完整构建日志仅保留在忽略目录 `.cache/learning-20261129/code37-build.log`，3032 字节，SHA256 为 `58c31326d47f598b1712520ff8527d7acbdfbfe16720d913fbe17d91681102b2`；按仓库规则不归档日志文件。

冻结文件：`apps/android/app/build/learning-proof/keling-4.5.1-learning-rc2.apk`，85,429,991 字节。

SHA256：`90bd80d4e6ea2e434329ed7bf7fc1581330efb23753db1f996566d531e095b7e`。

Manifest 实读 code 37、versionName 4.5.1-learning-rc2、minSdk 26、targetSdk 34。签名验证通过，证书 SHA256 仍为 `e7b4d86c7a02fb6bb1d21215c393b347d2d67652e5e45dfbe3a3d6c66b7c67a3`。同目录提供 `.apk.sha256` 和 `.verification.json` 校验文件。

72 个 stellar 资源、华文中宋字体及 5 个 graph-editor 文件均与统一源逐字节相同；图谱仍为 `editor-EIFBOCLQ.js` 和 `editor-45BADF5U.css`，临时加载夹具 Activity 不在 DEX。校验 JSON 见 [证据目录](learning-android-code37-2026-11-29/)。

正常覆盖安装自建 emulator-5584 成功，设备 package 信息确认为 37 / 4.5.1；旧专用账号登录态保留，正常启动进入首页，显示已累计 3 分钟。安装验证没有修改计时、题目或教学档案，没有调用模型。服务端二次部署后的最终教学回看尚待主线程信号；设备暂留用于这项已授权验证。

用户追加的 Web 首页“你好，探索者”和观测站标签布局问题也进行了 Android 只读核查：Android 的公开首页为知识星图页，没有该标签及框；未擅自修改无关的总览页通用问候卡。
