# 课灵体系恢复：验证与发布

本轮将当前应用叙事、界面称呼、Logo 和启动图恢复到课灵体系。Web 与 Android 共用四段课灵故事；助手恢复星芽，笔记、个人主页和各端导航使用原有功能名称。古籍名称与典据不再进入当前故事和使用指南，完整内容保存在 [古籍版单文件归档](../archive/古籍版完整归档-2026-12-02.md)，历史资料未删除。知识图谱、笔记、计时、教学恢复、浮球、跑酷和真实生成子阶段继续保留，数据标识符与接口不迁移。

## 验证范围

- 根目录 `npm run check` 通过；服务端教学、星球与视觉相关 29 项测试通过；图谱 9 项测试通过。
- [Web 验证](keling-restore-web-2026-12-02/README.md)：390／1440 两尺寸共 56 项检查通过，四段正文和指南同源，无页面错误；TypeScript 通过，lint 零错误与 26 项既有警告。最后修正设置页版本显示后重新通过 TypeScript 与隔离生产构建。
- [Android 验证](keling-restore-android-2026-12-02/README.md)：213 项测试通过，包内故事、典据、Logo 与共享源逐字节一致；启动图、应用名称、包名和签名已核查。图谱 HTML/JS 解码扫描无旧体系词。本轮没有实体手机或模拟器视觉验收。
- 官方模板构建通过。Windows 下本地 CLI 的动态 import 需将磁盘路径转为 file URL，并设置 npm 使用 Git Bash；仅修正未提交的本地 node_modules 与命令环境，不改变产品源码。最后设置页的两处版本信息修正和托管子路径经重新隔离构建、平台发布构建和 HTTP 字节核验。发布验收先后捕获设置页版本遗漏和构建环境变量名称错误；修正后在冻结阶段加入入口、API、字体路径、版本与缓存参数断言，先前候选不作为最终验收结果。

## 发布结果

最终版本 **4.9.0-keling-rc1 / Android code 47**。源码 `7f1a37e`，模板 `93ae9602bea250cfeb94f4e9fbe7c4995429a19c`，185 个生成 Git blob 一致。发布状态与逐项 HTTP 证据见 [deployment JSON](keling-restore-deployment-2026-12-02.json)。

APK 为 89,206,619 字节，SHA-256 `df9d88be61ee42adb2648cc73d434fe804abab96b938b9467f547e007d39bf74`；沿用 `com.keling.app` 和原预览调试签名。手机需安装更新包后显示新故事。

图标与 Logo 请求使用 `?v=keling-4.9` 避开旧资源缓存；入口与 Service Worker 维持不缓存响应，生成文件更新内容摘要。未修改用户已有课程或笔记，没有重新发送真实 AI 请求。HTTP 产物一致性与本地浏览器检查不表示所有外部模型调用均成功，也不冒称生产浏览器或用户设备已经更新。

Final release `7714528737153862919`: finished, error_logs=[], source `7f1a37eed949a37addd83793b05f318d6285f624`. HTTP checks passed: 81 generated files, 17 public resources on each origin, four versioned brand asset requests, and both complete APK hashes.
