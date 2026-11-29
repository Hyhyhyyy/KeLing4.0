# Android 教星芽：候选包与确定性验证

2026-11-29，构建阶段候选版本 `4.4.0-teachback-rc1` / `versionCode 35`。本记录保留原生代码、协议夹具、状态转换、安装包和发布前非 AI 界面检查的历史范围。后续正式部署上的真实教学与草稿输入已单独完成，见[原生接续记录](teachback-android-production-2026-11-29/README.md)。本文不把合成响应当作真实 AI 输出，也不把流程结束当作学生已经掌握。

## 实现与边界

知识星球保存后的页面现在明确分为「学习」「探索练习」「教星芽」。学习页和练习页均可进入教学，不需要先把原题全部答对。老师是使用者，星芽是学员；依次记录自己的讲解、对疑问的补讲、检查星芽复述后对新情境的解释，最后回看已有依据与仍需补讲之处。每档最多再教至三轮；该上限只约束流程与档案长度，不代表掌握度。

`TeachbackApi` 仅访问 `/learning/v1/teachback/sessions` 及其独立子资源。账号档案通过列表与详情读取，可继续另一端已经保存的会话；游客将原签名草稿 JSON 原样传入创建接口，档案令牌只保存在当前游客生命周期的内存中。客户端不发送自拟教师回答，也不在请求失败时生成替代内容。服务端固定使用已有模型配置，不额外猜测 BYOK 参数。

`TeachbackViewModel` 由 `PlanetViewModel` 持有并关闭，只取得独立教学 API，没有星球写入或作答 API。`PlanetQuestionCard`、题目模型、六题型判分与进度算法均未更改；练习卡仍使用原来的 `SaveableStateHolder("planetId:questionId")`。专用模拟器已实际观察到旧多选题的未提交勾选在三个阶段往返后保留；该观察不代替所有题型或教学草稿的界面验收。

讲义、讲义引用及来源引用展开时自动记录 `usedNotes=true`，只查看自己的讲解摘录则不标记。返回对应学习页也会标记查看讲义。标记不允许通过取消复选框掩盖已发生的查看；回复等待期间查看的资料会保留到下一次讲解。进入下一阶段或新一轮时，旧引用折叠，避免可见的旧资料绕过新轮标记。`usedNotes=false` 在界面显示为“本次未标记参考讲义”，不宣称独立掌握。

失败或主动取消保留原讲解和服务端状态，不推进当前教学阶段；请求是否送达不确定时复用原提交编号，避免重复产生对话。已确认的失败重试使用新编号。版本冲突会读取最新档案并保留本地文本。离开教学面板只停止本地轮询，不取消服务端任务；返回后重新读取。讲义过期的档案只供回看，可另建档案。上述规则均不修改原星球、题目或学习进度。

## 测试证据

| 范围 | 结果 | 证据边界 |
| --- | --- | --- |
| 首次完整 Android 测试 | 154 / 154，通过 | 包括原有 142 项和当时 12 项教学测试 |
| 引用查看标记修正后的教学测试 | 13 / 13，通过 | 重新执行整个 `TeachbackTest`；新增一项引用分类与实际提交标记验证，未声称最终重新执行了全量 155 项 |
| Kotlin 编译与 APK 打包 | 通过 | 最后候选包对应修正后的源码 |
| Android Lint | 0 错误 / 40 警告 | 沿用既有警告；报告在 `apps/android/app/build/reports/lint-results-debug.xml` |
| 资源与签名 | 通过 | 授权字体、72 个 stellar 文件、5 个图谱文件逐字节匹配当前源文件；签名与旧版相同 |
| 原生非 AI 界面 | 通过限定范围 | 720×1560 / 360dp：三个阶段标签单行、未提交多选往返保留；未发送答案或教学模型请求 |
| 新版真实教学 AI、教学草稿 | 未执行 | 本轮模型调用 0 次，等待统一部署后接续 Web 创建的同一档案 |

13 项教学测试覆盖：完整响应与证据解析、账号独立路径和版本参数、游客签名未知字段及令牌隔离、三次交流和新轮留档、失败保留/新请求重试、网络不确定请求幂等、等待期间查看讲义、主动取消、本地等待超时和刷新续读、旧讲义/轮数边界、离开与返回面板、版本冲突恢复，以及讲义/来源/学生摘录三种引用的标记区别。模型响应均来自可控夹具。

复现命令：

```powershell
& .cache/tools/gradle-8.5/bin/gradle.bat -p apps/android testDebugUnitTest lintDebug assembleDebug --console=plain --max-workers=2 --no-daemon
& .cache/tools/gradle-8.5/bin/gradle.bat -p apps/android testDebugUnitTest --tests com.keling.app.teachback.TeachbackTest lintDebug assembleDebug --console=plain --max-workers=2 --no-daemon
```

## 候选安装包

- 路径：`apps/android/app/build/teachback-proof/keling-4.4.0-teachback-rc1.apk`
- 大小：86,081,299 字节。
- SHA-256：`fa83b2e16d215c8707d9b6e0177cda0b65ce6b8cf26c52fb6892fb327a41ebc1`。
- 版本：`4.4.0-teachback-rc1` / 35，最低 API 26，目标 API 34。
- 签名证书 SHA-256：`e7b4d86c7a02fb6bb1d21215c393b347d2d67652e5e45dfbe3a3d6c66b7c67a3`，现有 Android Debug 证书。
- 华文中宋 SHA-256：`e822a3f2859a6cc982f04c6ad1eabc18371ce26d6874b710188a30c35dced0f1`。
- 图谱脚本：`editor-5Z5EDZT7.js`，SHA-256 `31fac6b7230d7aaa55b6de18f74fa5e1b3fdee8a31674def476519d35b23c26c`。

初次候选 `4fd703faaad961ed5b638b74805bc223a98f269b6fc18e9e7cc16d0aeec67111` 和第二次候选 `412e71240633f95b068e2240457bad12284e651585bceb1eb5b5662d1288aa63` 均已被上述包完整替代，不能发布旧哈希。最后一次改动仅调整三阶段按钮宽度权重（0.8 / 1.2 / 1.0），保留原字体及完整标签；Kotlin 编译和打包再次通过，未为纯布局重复全部单元测试。机器可读结果见[配套记录](teachback-android-2026-11-29.json)。此处“候选”指本记录形成时的构建状态，后续发布状态以统一发布记录为准。

## 原生非 AI 观察

仅启动项目专用 `keling_journey_20261127` / `emulator-5584`（本轮进程 38448），覆盖安装最终候选，沿用原专用测试账号。屏幕 720×1560、density 320，即 360dp 宽。等宽按钮曾使“探索练习”折为两行，调整权重后已完整单行显示；其余新教学入口内容在该宽度可见，没有水平截断。

在已有奶龙星球的第一道六选项多选题中，持久答案对应勾选 `[true,true,true,false,false,true]`。只在本地勾选第四项后，经过“探索练习 → 教星芽 → 学习 → 探索练习”，读回勾选仍为 `[true,true,true,true,false,true]`；全程未点击作答提交。留证后恢复本地第四项未选。正式教学后端尚未发布，进入教星芽时独立档案读取显示请求失败，保留此真实状态，不将它称为已完成教学闭环。没有新建教学档案，也没有发送教学 turn。

四张完整屏幕：[修正后的学习阶段](teachback-android-2026-11-29/03-fixed-learning-phase.png)、[未提交的勾选](teachback-android-2026-11-29/04-pending-answer.png)、[发布前教学入口及真实读取失败](teachback-android-2026-11-29/05-teaching-before-server-release.png)、[往返后的相同勾选](teachback-android-2026-11-29/06-answer-preserved-after-three-phases.png)。

该阶段专用模拟器曾按主线程要求保留，随后已完成新版同一教学档案的真实第 2 / 3 步及草稿保留检查。最终已卸载临时剪贴板辅助并关闭本轮 5584，详见[生产验证与关闭记录](teachback-android-production-2026-11-29/README.md)。未操作其他模拟器。
