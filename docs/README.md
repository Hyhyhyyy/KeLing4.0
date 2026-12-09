# 项目文档

## 2026-12-09 AgentArts 学习计划启用

线上规划已明确切至 AgentArts，并完成真实课程资料 API 成功验证；正式账号网页画面与华为控制台调用链对应仍需补齐。未变更应用源码及 Android。[验收记录](validation/agentarts-activation-2026-12-09.md)。

## 2026-12-09 后台创建星球已上线

Web与服务端 **4.11.0-generation-rc1** 已发布：提交后显示创建中占位，离开页面仍继续，账号重开恢复记录，成功后服务端自动保存；失败在原卡重试。Android code49本地包完成，线上下载仍准确保留旧code47，勿降级。[发布验证](validation/planet-generation-release-2026-12-09.md) · [HTTP证据](validation/planet-generation-deployment-2026-12-09.json)。

## 2026-12-09 星球笔记与计时已上线

Web与服务端 **4.10.0-planet-notes-rc1** 已发布：错题、相关星芽对话自动归入星球笔记，笔记与计时仅在星球内操作，首页显示累计时长，日历标记签到。Android新版code48本地包已完成，平台存储写入锁尚未解除，在线下载准确保留旧版4.9/code47，勿降级。[发布验证](validation/planet-notebook-release-2026-12-09.md) · [HTTP证据](validation/planet-notebook-deployment-2026-12-09.json)。

## 2026-12-09 星球笔记与计时（本地完成，待发布）

4.10.0-planet-notes-rc1 / Android code48：错题与星芽对话自动归入星球笔记，笔记及计时操作集中到星球内；首页显示累计时长，日历标记签到。两端实现与测试已完成，妙搭授权已恢复，超额文件已清理至21%，平台仍限制写入至次日，尚未上线。[验证与发布状态](validation/planet-notes-2026-12-09.md)。


## 2026-12-02 课灵体系恢复

当前版本 **4.9.0-keling-rc1 / Android code 47**：应用名称、原 Logo、启动图、四段开场故事和各端可见称呼恢复课灵／星芽。学习图谱、笔记、计时、教学、浮球、跑酷和真实生成子阶段继续保留。[发布验证](validation/keling-restore-release-2026-12-02.md) · [古籍版完整单文件归档](archive/古籍版完整归档-2026-12-02.md)。下文涉及瀛寰等名称的内容均为历史记录。

## 2026-12-01 真实生成子阶段

生成阶段现在可显示实际函数边界对应的具体子阶段，涵盖检索、规范化、核验、修订、视觉参考与结果保存；不模拟模型内部进度。共享36项受控标签，保持旧activity与Android兼容。[验证与发布](validation/planet-generation-substages-2026-12-01/README.md)。

## 2026-12-01 星球生成进度侧栏

Web 生成期间右侧展示真实后台步骤及当前活动，小屏单列可见；跳过、完成、失败分别标记，45 秒未收到新阶段时提示本页状态。保持 4.8.1/code46，无 Android 或后台业务变更。[验证与发布](validation/planet-generation-side-2026-12-01/README.md)。

## 2026-12-01 学习主线故事

当前已发布 **4.8.1-learning-story-rc1 / Android code 46**。开场 v6 共十二段：生成知识图谱、沿图学习、先做题、反过来教翾、核对复述与新情境，再以航记、计划和计时接续学习。伙伴、仙号与陈设只在末段简述。两端共用正文，使用指南可重温故事并查典据。[完整正文与出处](design/learning-voyage-story.md) · [验证记录](validation/learning-story-release-2026-12-01.md)。以下版本保留为历史状态。

## 2026-12-01 随行翾与星际跑酷

当前已发布 **4.8.0-arcade-rc1 / Android code 45**。网页问翾统一进入右侧翾光球，两端跑酷支持点击跳跃，结束后结晶入账；首次故事结束或跳过显示箭头引导。恢复课灵故事框外观，并修复游客教学建档、断网读取与超时恢复。[设计与使用](design/XUAN_COMPANION.md) · [验证记录](validation/xuan-arcade-release-2026-12-01.md)。以下版本为历史状态。

## 2026-11-30 翾、九段故事与星槎新图

当前已发布 **4.7.2-story-rc1 / Android code 44**。伙伴名为翾（xuān）；九段故事在首次介绍时注明生僻字读音、讲清典故，以段内加粗着色标重点，使用指南可随时重温。星槎使用木筏渡天河的新图。[本轮记录](validation/xuan-story-release-2026-11-30.md)与[完整故事](design/yinghuan-xuan-story.md)。以下版本保留历史状态。

## 2026-11-30 半古半今与全应用文字

当前已发布 **4.7.1-story-rc1 / Android code 43**。故事以典籍原句起笔，短句半古半今；操作、失败与保存说明清楚直接，重点加粗着色，详细典据按需展开。覆盖 Web 与 Android 自有文字，用户内容保持原样。[本轮记录](validation/story-copy-release-2026-11-30.md)与[表达规则](design/yinghuan-readable-language.md)。以下版本保留历史状态。

## 2026-11-30 瀛寰品牌与古典星际设定

本轮已发布 **4.7.0-yinghuan-rc1 / Android code 42**：应用更名瀛寰，星槎是探索载具，重明是 AI 伙伴；同步两端品牌图、桌面图标、导航、故事、典籍说明和相关文案。原账号、接口、包名和数据模型保留。构建、实际运行与发布状态见[本轮记录](validation/yinghuan-release-2026-11-30.md)。以下旧日期版本与称呼保留历史意义，不覆盖本轮状态。

当前交付版：**4.6.3-visual-rc1 / versionCode 41**。从[产品介绍](PRODUCT_INTRODUCTION.md)查看题面原文链接、简单图像和每次“教星芽”讲解的附件入口；实际发布与验证见[本轮记录](validation/study-visuals-release-2026-11-30.md)。初步学习的出题、判分和作答记录保留，教学档案分别记录学生讲解和辅助资料。

学习导航、探索练习、教星芽和学习状态复用已有星芽配图；计时入口统一为“开启星舰记录仪”，开启后记录学习时长，线下自学也可使用。星球形象每次绘制一张后直接展示，不再按生成图的主题或外形自动复核、重绘；不满意时可追加要求手动重绘。

生成受阻时，可继续搜索、补充语境或固定来源锚点；暂时无法抵达的主题可保存为待探索记录，再从原输入继续尝试。报告成功保存才显示已记录至中控，不代表人工已接单。

“教星芽”中选择文件，上传后预览实际解析结果，勾选片段再发送。支持 TXT、Markdown、文字 PDF、DOCX、PNG、JPEG（以在线能力为准），每份 512 KiB 以内，每次最多 3 份，选段合计 6000 UTF-16 字元以内；扫描 PDF 不支持 OCR，文件不替代学生讲解。流程依据见[教星芽设计](design/TEACH_STARSPROUT.md)，计时与有效节点证据见[学习记录设计](design/LEARNING_PROGRESS.md)，主题检索见[主题星球设计](design/TOPIC_PLANETS.md)。[五分钟答辩材料](defense/README.md)尚未同步新功能画面；原账号与实体条件见[人工事项](validation/manual-followups-2026-11-29.md)。

最终 Android 为 206 项单元测试通过；真实解析与模型、公开入口、模拟器界面和实体手机各有不同验证范围，详见本轮记录。下列旧日期的测试和演示库记录保留作追溯，不能替代当前验收。

## 使用、开发与部署

| 文档 | 用途 |
| --- | --- |
| [项目首页](../README.md) | 功能、有效入口、本地启动与基本检查 |
| [华为工作流交接](handovers/huawei/README.md) | 原部署账号持有人的恢复步骤、接口样例、验收与回传信息；附 Word 文档 |
| [在线使用指南](https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/guide) | 首次上手、模块步骤、保存与账号、AI 连接及常见问题 |
| [产品介绍](PRODUCT_INTRODUCTION.md) | 游戏化学习流程、账号与游客、AI 使用边界 |
| [贡献指南](../CONTRIBUTING.md) | 工程约定、资源与数据变更要求 |
| [部署说明](DEPLOYMENT.md) | 当前托管关系、本地与容器部署 |
| [妙搭适配源](../deploy/miaoda/README.md) | 官方模板的接入与部署副本生成 |
| [发布指南](RELEASE_GUIDE.md) | 版本、签名、安装包和下载校验 |
| [应用商店上架准备](APP_STORE_READINESS.md) | 当前 Android 版本差距、华为渠道流程与主体办理事项 |
| [迁移与恢复](design/DATA_MIGRATION_AND_RECOVERY.md) | 数据升级、备份及失败恢复 |

## 架构与设计依据

- [总设计](MASTER_DESIGN.md)：产品问题、架构和各阶段设计依据；其中阶段性统计保留原日期。
- [AI 上下文契约](AI_CONTEXT_CONTRACT.md)：课程、笔记和任务进入 AI 的预览与确认协议。
- [远征端云契约](design/EXPEDITION_CONTRACT_V1.md)：学习规则、提交、冲突与结算边界。
- [原始游戏化升级方案](design/source/KELING_GAMIFIED_UPGRADE_PLAN_FINAL_2026-10-30.md)及[设计来源](design/source/SOURCE.md)：保留逐字提案原文及原始 SHA-256；其中相对路径属于原工作区，不改写为当前代码引用，也不将计划当作完成情况。
- [交付与设计台账](ITERATION_BACKLOG.md)：阶段历史和未实施设想，不是周期任务队列。

## 资源与验证

- [仓库整理验证](validation/repository-cleanup-2026-10-31.json)：删减前的资源、构建与测试历史结果，只适用于记录中的提交。
- [共享素材与提示词](../assets/stellar/README.md)：69 张 WebP 和一张 PNG 启动图标同时供 Web、Android 使用；两端打包副本均生成，不再提交 Android 独立副本。
- [共享字体](../assets/fonts/README.md)：华文中宋 TTF 与 WOFF2 的来源、授权确认及构建方式。
- [统一素材清单](../assets/stellar/manifest.json)：集中保留当前素材与原 PNG 来源摘要、既有编码记录。既有 WebP 使用有损编码，新增标题与箭头明确使用无损编码；以各条目记录为准。普通 Android 构建不依赖 Python。
- 原 PNG 及旧 Android 编码清单可从 [Git 提交 9583827](https://github.com/Hyhyhyyy/KeLing4.0/tree/9583827/assets/stellar)追溯；导出和 `prepare-stellar-art.py` 再制作方法见共享素材说明。当前文件体积限制不要求删除 Git 来源历史。
- [4.0.4 注册登录与直连交付](auth/DIRECT_ACCESS_2026-10-31.md)及[验证数据](auth/validation-direct.json)：无代理 Chrome、Android 14 模拟器、跨端账号与完整安装包下载证据。
- [历史验证数据](validation/)与[历史截图](screenshots/)：按日期和版本解释，不代表当前所有功能已经验收。

## 历史与竞赛资料

- [历史记录索引](history/README.md)：旧版技术说明、实施记录、交付材料与旧部署方式。
- [2026—2027 华为 ICT 竞赛核验](competition/huawei-ict-2026-2027.md)：适用范围和未确认事项。
- [原省赛运行说明](competition/legacy-province-running.md)：旧分支的历史复现说明。
- [已提供提交材料的要求提取](design/SUBMISSION_REQUIREMENTS_2026-10-30.md)与 [competition](competition/)：保留原始依据，不将历史省赛要求套用到当前赛事。

真实模型效果、实体手机、长期可用性和学生学习收益需要各自的验证证据；目录、原画、模拟响应或历史单次成功不能替代这些证据。
