# 项目文档

## 2026-12-09 统一学习规划已上线

Web与共享服务 **4.12.0-planning-rc1** 已发布。星球/课程可直接进入计划与复盘，规划参考课程资料、掌握情况、智能笔记和学习时长；确认后进入原任务列表并返回课程学习。华为AgentArts是课灵后台能力。旧世界观资料已移出GitHub当前分支，本地留档。Android code50本地包完成，在线仍为code47。[整合与验证](validation/planning-integration-2026-12-09.md)。

## 2026-12-09 AgentArts 学习计划启用

线上规划已明确切至 AgentArts，并完成真实课程资料 API 成功验证；正式账号网页画面与华为控制台调用链对应仍需补齐。未变更应用源码及 Android。[验收记录](validation/agentarts-activation-2026-12-09.md)。

## 2026-12-09 后台创建星球已上线

Web与服务端 **4.11.0-generation-rc1** 已发布：提交后显示创建中占位，离开页面仍继续，账号重开恢复记录，成功后服务端自动保存；失败在原卡重试。Android code49本地包完成，线上下载仍准确保留旧code47，勿降级。[发布验证](validation/planet-generation-release-2026-12-09.md) · [HTTP证据](validation/planet-generation-deployment-2026-12-09.json)。

## 2026-12-09 星球笔记与计时已上线

Web与服务端 **4.10.0-planet-notes-rc1** 已发布：错题、相关星芽对话自动归入星球笔记，笔记与计时仅在星球内操作，首页显示累计时长，日历标记签到。Android新版code48本地包已完成，平台存储写入锁尚未解除，在线下载准确保留旧版4.9/code47，勿降级。[发布验证](validation/planet-notebook-release-2026-12-09.md) · [HTTP证据](validation/planet-notebook-deployment-2026-12-09.json)。

## 2026-12-09 星球笔记与计时（本地完成，待发布）

4.10.0-planet-notes-rc1 / Android code48：错题与星芽对话自动归入星球笔记，笔记及计时操作集中到星球内；首页显示累计时长，日历标记签到。两端实现与测试已完成，妙搭授权已恢复，超额文件已清理至21%，平台仍限制写入至次日，尚未上线。[验证与发布状态](validation/planet-notes-2026-12-09.md)。


## 2026-12-02 课灵体系恢复

当前版本 **4.9.0-keling-rc1 / Android code 47**：应用名称、原 Logo、启动图、四段开场故事和各端可见称呼恢复课灵／星芽。学习图谱、笔记、计时、教学、浮球、跑酷和真实生成子阶段继续保留。[发布验证](validation/keling-restore-release-2026-12-02.md)。

## 2026-12-01 真实生成子阶段

生成阶段现在可显示实际函数边界对应的具体子阶段，涵盖检索、规范化、核验、修订、视觉参考与结果保存；不模拟模型内部进度。共享36项受控标签，保持旧activity与Android兼容。[验证与发布](validation/planet-generation-substages-2026-12-01/README.md)。

## 2026-12-01 星球生成进度侧栏

Web 生成期间右侧展示真实后台步骤及当前活动，小屏单列可见；跳过、完成、失败分别标记，45 秒未收到新阶段时提示本页状态。保持 4.8.1/code46，无 Android 或后台业务变更。[验证与发布](validation/planet-generation-side-2026-12-01/README.md)。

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
- 旧版资料（已移出当前源码树）与[历史截图](screenshots/)：按日期和版本解释，不代表当前所有功能已经验收。

## 历史与竞赛资料

- [历史记录索引](history/README.md)：旧版技术说明、实施记录、交付材料与旧部署方式。
- [2026—2027 华为 ICT 竞赛核验](competition/huawei-ict-2026-2027.md)：适用范围和未确认事项。
- [原省赛运行说明](competition/legacy-province-running.md)：旧分支的历史复现说明。
- [已提供提交材料的要求提取](design/SUBMISSION_REQUIREMENTS_2026-10-30.md)与 [competition](competition/)：保留原始依据，不将历史省赛要求套用到当前赛事。

真实模型效果、实体手机、长期可用性和学生学习收益需要各自的验证证据；目录、原画、模拟响应或历史单次成功不能替代这些证据。
