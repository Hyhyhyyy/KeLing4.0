# Android 教学附件与题面材料验证

2026-11-30，候选版本 **4.6.0-media-rc1 / code 38**。本记录区分本地界面夹具与正式包安装；不把夹具解析、夹具回复当作线上文件理解或真实模型结果。发布由主线程统一处理。

## 实现范围

`TeachbackAttachmentPanel` 使用系统文件选择器，格式以服务端 capabilities 为准。文件限 512 KiB，每次讲解最多 3 份，先显示实际解析内容，再显式勾选片段，总量不超过 6000 UTF-16 字元。上传/解析等待、失败和移除都保留原讲解；没有完成解析或没有选段时不发送。已明确失败的解析重新请求使用新编号，网络结果不明时复用原请求编号。

`TeachbackApi` 通过独立附件端点上传与轮询；账号和游客继续分别使用账号凭据与本档凭据。`TeachbackViewModel` 按 session 保存附件草稿，教学 turn 只传附件编号、内容哈希和所选 span 编号，不把文件正文并入学生讲解。回看显示逐轮冻结的文件名、页码、所选内容；查看附件依据会标记参考资料。13 项附件失败码与共享表逐项一致，未知 HTTP 错误不显示上游原文。

`PlanetQuestionMediaPanel` 用原生 Canvas 绘制固定 600×360 的五种图元，保留华文中宋和薄荷、金、米白配色；支持放大、横向查看和文字替代。外链只能来自本题有效检索来源，用户点击才打开。问星芽收到可见题面材料和图示文字，答案、解析、自核要点不进入请求。原判分和作答记录机制未改。

## 自动检查

- 针对性 36/36：新附件 11、新媒体 4、原教学 14、相似题与题内星芽 7。
- 最终全部 JVM 测试 **198/198**；`assembleDebug` 与 `lintDebug` 成功。Lint 0 错误、40 警告。
- 验证附件状态/选段/UTF-16 上限、失败与幂等重试、取消/恢复、游客凭据隔离、旧档兼容；媒体验证坐标/图元边界、实际来源引用、旧签名字段兼容和无答案上下文。
- 构建日志仅保留在 `.cache/attachments-android-20261130/final-build.log`，SHA-256 `e3f8207adb669cb8c730c91e08af468471ab3d4b8490d45bd9a0bb04e201f644`；没有将 `.log` 加入归档。

## 手机界面证据

专用 Android 34 AVD，720×1560 像素、360dp 宽。临时 Activity 和本地 FakeService 只通过 `.cache` 的 Gradle init script 注入，没有写入正式 Activity 或正式源目录。每个夹具页面明确显示“本地界面夹具 · 无模型调用”。

实际使用系统文件选择器读取 304 字节 TXT，夹具返回 4 段；明确勾选第 2、3 段，共 53 字元。切换面板后讲解和选择保留。加入失败文件后，发送按钮禁用，原 53 字元选择不丢；移除失败项后，教学档案仅回看两段所选内容。题面中五种图元、来源摘要及放大横滚实际可见，无正文横向溢出。

夹具安装包沿用测试阶段 code37 元数据；正式代码构建前将提示“仅发送勾选片段”明确为“讲解仅使用勾选片段”，档案序号明确为“所选片段”，避免混淆整文件解析与选段使用范围。图片不冒充最终线上解析验收。

- [附件解析预览](teaching-media-android-2026-11-30/fixture-attachment-spans.png)、[显式选择两段](teaching-media-android-2026-11-30/fixture-selected-spans.png)
- [失败仍保留选择](teaching-media-android-2026-11-30/fixture-parse-failure-preserved.png)、[所选附件回看](teaching-media-android-2026-11-30/fixture-turn-attachment-archive.png)
- [题面完整图示](teaching-media-android-2026-11-30/fixture-question-material.png)、[放大图示](teaching-media-android-2026-11-30/fixture-diagram-enlarged.png)、[横向查看右侧](teaching-media-android-2026-11-30/fixture-diagram-pan-right.png)
- [最终 code38 覆盖安装后的正常入口](teaching-media-android-2026-11-30/final-code38-home.png)

## 冻结包

路径：`apps/android/app/build/teaching-media-proof/final/keling-4.6.0-media-rc1.apk`，**85,536,483 字节**。SHA-256：`19e43db35f42a0227a3676cdecd0fc05dfd9927d8aa2709f8f93fb5003604494`。同目录 `.apk.sha256` 已生成。

证书 SHA-256：`e7b4d86c7a02fb6bb1d21215c393b347d2d67652e5e45dfbe3a3d6c66b7c67a3`，沿用现有 Android Debug 签名；不是应用商店正式签名。正式 HTTPS 接口已核对。5 个图谱资源、70 张星际图片及 2 份星际 JSON、华文中宋字体与 canonical 文件逐字节一致。DEX、ZIP 中无测试 Activity、FakeService 或夹具数据，正式包已覆盖安装并核版本 38。完整检查见 [APK 核验](teaching-media-android-2026-11-30/apk-verification.json)。

仅本轮自建 AVD 5584 已关闭并核实不再列出；其测试下载文件已删除。未调用生产模型，未写入生产教学/练习/计时记录，未上传或发布。DOCX、PNG、JPEG 的真实解析与跨端教学附件应以主线程安排的线上实测为准；本轮未测实体手机或屏幕阅读器。
