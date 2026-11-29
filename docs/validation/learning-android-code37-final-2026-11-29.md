# Android code 37 具体失败原因最终包

后续生产只读回看已经完成：两份真实教学档案、1/3 节点进度及 208471ms 时长跨端一致，专用 AVD5584 已关闭，见 [最终生产验收](learning-android-production-2026-11-30.md)。下文保留构建冻结时点的范围。

最终版本仍为 4.5.1-learning-rc2 / code 37，此版本在本次重打时尚未公开。此前仅改版本号的候选保留、不覆盖，最终应使用 `rc2-final` 文件。本次 Android 只增加兼容的固定失败原因展示，没有改变学习题、判分、计时、节点教学或星球记录结构。

## 失败原因如何显示

服务端的 `failure.reasons` 只接受 shared 定义的 23 个枚举，每个枚举限定合法顶层错误码。Android 去重并最多保留 3 项，通过本地固定中文替换笼统说明，继续显示原有建议；例如答案与解析冲突、题面条件不足、排序不唯一、引用不能对应材料、图谱关系无效或形象依据不足。未知枚举、非字符串、与错误码不匹配的原因均被过滤。服务器原始报错、诊断、凭据和任意文案不直接展示。

HTTP 错误、异步任务 FAILED 与图片局部 warnings 使用同一入口。异常再次包装和 Compose 卡片重新校验时仍保留有效原因。图片局部 warning 只在响应外层，签名草稿及未知扩展字段完整保留。手机连接失败仍与服务器连接模型失败分开。

## 检查范围

本轮运行 18 项针对性测试，全部通过：原有 GenerationFeedback 10 项、AiJobs 3 项及新增 GenerationFailureReasons 5 项。新增测试覆盖实际 shared 函数导出的 31 种合法“错误码—原因”组合、未知及跨类别过滤、去重与上限、HTTP 到 UI 异常链、完整异步轮询协议夹具，以及图片 warning 不修改签名草稿。测试使用 MockEngine，不是真实模型请求。

之前 code 36 的全套 178 项通过结论保留在 [原记录](learning-android-2026-11-29.md)；本轮重跑了其中 13 项并增加 5 项，不能将本轮 18 项写为全套 183 项已重新运行。测试摘要见 [targeted-tests.json](learning-android-code37-final-2026-11-29/targeted-tests.json)。

`assembleDebug lintDebug` 成功，用时 2 分 10 秒，48 个任务中 7 个执行、41 个无需重跑。完整日志仅保留在忽略目录，不将 `.log` 文件提交仓库：

- `.cache/learning-20261129/reasons-tests.log`，SHA256 `c61fad96acdd170d01f73f69c2da2b35b623d596c98a395cd640a55c87844383`。
- `.cache/learning-20261129/code37-final-build.log`，SHA256 `e89faedc157d6be697b5b17e4af58c6be7b1732e43d367514d0030e6ab1aabf3`。

## 冻结产物

文件：`apps/android/app/build/learning-proof/rc2-final/keling-4.5.1-learning-rc2.apk`，86,064,545 字节。

SHA256：`3f0777a4ce75855a8a7b4f0276487ea891191dd88bb3aadcd63048f7d7737b37`。

Manifest 实读 versionCode 37 / 4.5.1-learning-rc2、minSdk 26、targetSdk 34。签名验证通过，证书 SHA256 为 `e7b4d86c7a02fb6bb1d21215c393b347d2d67652e5e45dfbe3a3d6c66b7c67a3`。同目录提供 `.apk.sha256` 和 `.verification.json`。72 个 stellar 资源、华文中宋字体及 5 个 graph-editor 文件与统一源逐字节相同；临时 UI 夹具 Activity 不在 DEX。完整校验见 [apk-verification.json](learning-android-code37-final-2026-11-29/apk-verification.json)。

正常覆盖安装专用 emulator-5584 成功，系统确认 code 37，原账号恢复进入首页，显示原累计 3 分钟。本轮没有触发生成、教学或计时修改；尚未以 code 37 做新服务的真实教学回看。现有 code 36 生产计时、3 节点图谱和拒绝无效教学结果的证据仍单独保留。AVD 按主线程安排保留用于后续只读回验，不操作其他模拟器。
