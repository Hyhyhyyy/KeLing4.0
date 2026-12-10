# 课灵 · KeLing

**课灵：以华为 AgentArts 工作流连接学习规划与复盘的多端 AI 学习应用。** AgentArts依据课程资料与学习记录生成计划，确认后进入课灵任务，再返回知识星球完成学习、练习与教星芽。知识图谱、智能笔记和学习计时为这个过程提供上下文。

[打开课灵](https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg) · [使用指南](https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/guide) · [Android 下载](https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/download/android)

当前线上为 **4.12.0-planning-rc1**，AgentArts 已启用并完成真实课程资料调用；本轮学习流程整合的实现与发布状态见[集成记录](docs/validation/planning-integration-2026-12-09.md)。Android 4.12/code50 已本地构建，平台在线下载仍为4.9/code47，不能将本地包称为已上线。

## 华为能力与参赛展示

优先展示 AgentArts 的真实规划、课程依据、任务执行与学习复盘，再展示知识星球生成和其他功能。当前华为能力已接入规划与复盘；星球生成迁入 AgentArts 尚为接入方案，不能称为已经实现。[展示顺序与星球生成方案](docs/defense/agentarts-first-2026-12-10.md)。

## 学习流程

1. **创建星球。** 输入主题，后台检索资料并生成讲解、知识图谱与练习。提交后即出现“星球创建中”；离开页面仍继续生成，账号再次打开可查看，失败可重试。
2. **学习与练习。** 沿图谱阅读、作答和核对来源；不清楚时向星芽提问。同类练习、题面材料和图像用于辅助理解，不能代替事实核查。
3. **教星芽。** 用自己的话讲解知识点，回应疑问、核对复述与新情境。掌握状态依据教学证据，不能仅凭练习次数、装饰奖励或计时增加。
4. **积累记录。** 错题及相关对话自动形成对应星球的智能笔记；笔记和学习计时在星球内查看与操作。首页展示累计时长，日历标记签到。
5. **安排下一步。** 学习计划与复盘使用课程资料及可核验学习记录。计划先供核对，确认后加入同一任务列表，再回到相应课程继续学习。

星芽悬浮球统一提供问答和点击跳跃的跑酷小游戏；头像、称号、家具及结晶奖励与知识掌握状态分开记录。游客使用本次临时工作区，正式账号的数据由共享服务保存。

## 验证与边界

华为工作流已通过真实API调用，密钥仅在服务端。具体底层模型节点、正式账号网页画面与华为控制台对应证据仍须按[启用验收](docs/validation/agentarts-activation-2026-12-09.md)补齐；不能将其他模型的成功称为华为模型验证。

教学讲解可附TXT、Markdown、文字PDF、DOCX、PNG、JPEG，每份512KiB以内、每次最多3份；上传后预览并选取片段。扫描PDF不支持OCR，附件不能替代学生自己的解释。

当前预览包为Android调试签名应用，不是原生HarmonyOS NEXT完成版。真实设备、真实模型、自动化测试和学习效果是不同的验证对象，详见[项目文档](docs/README.md)。

## 项目结构

```text
apps/
  web/                React + TypeScript + Vite
  server/             Express + Prisma，账号与学习 API
  android/            Kotlin + Jetpack Compose
packages/shared/      共享数据契约、学习规则与测试样例
assets/stellar/       两端共用运行素材、清单和生成来源
scripts/              开发、构建、校验与部署辅助脚本
deploy/               部署配置
docs/                 当前文档、设计依据与历史归档
```

`assets/stellar` 统一维护两端共用的 73 张 WebP 和一张 PNG 启动图标，网页与 Android 打包副本由构建生成。早期原 PNG 可从 Git 提交 `9583827` 追溯，新绘资源保留独立原稿和提示词记录。详见[资源维护说明](assets/stellar/README.md)。

## 本地运行

需要 **Node.js 22.13 或以上版本**。Android 另需 **JDK 17、Android SDK 34**。

```sh
git clone https://github.com/Hyhyhyyy/KeLing4.0.git
cd KeLing4.0
npm ci
npm run setup:local
npm run dev
```

网页访问 `http://localhost:5173`，API 为 `http://localhost:3001/api`。本地初始化创建被 Git 忽略的环境配置和随机 JWT 密钥，使用 SQLite；已有库会保留并执行适用的增量升级。升级前先阅读[数据迁移与恢复](docs/design/DATA_MIGRATION_AND_RECOVERY.md)。

公开妙搭部署已注册公共模型能力，无需个人 Key 即可使用已接入的 AI 入口。独立本地部署仍需配置模型服务；没有配置时，可使用课程、任务和内置规则练习，模型失败不会以示例答案冒充。不要把密钥写入客户端包或提交到 Git。

Android 在 Android Studio 中打开 `apps/android`。默认连接当前线上服务；连接本机开发 API 时，可使用模拟器地址：

Android 的 `prepareGraphEditor` 会通过 Node.js 构建两端共用的 X6 图谱。即使只构建 Android，也须先在仓库根目录执行 `npm ci --ignore-scripts`，安装锁定的 `esbuild` 等依赖；不需要启动网页或 API 服务。CI 和手动预览构建会自动完成此步骤。

```sh
cd apps/android
./gradlew assembleDebug -PKELING_API_BASE_URL=http://10.0.2.2:3001/api
```

Windows 使用 `gradlew.bat`；中文目录可从仓库根目录运行 `./scripts/android-check.ps1 -Lint`。部署方式见[部署文档](docs/DEPLOYMENT.md)。

## 构建与检查

```sh
npm run check
npm test
npm run test:web
npm run test:updates --workspace=keling-web
npm run assets:check
```

```sh
cd apps/android
./gradlew testDebugUnitTest assembleDebug lintDebug
```

`npm test` 使用隔离的临时 SQLite 数据库，不应对生产库运行开发初始化。测试通过不替代真实设备、模型或学习效果验证。

## 文档与贡献

- [文档索引](docs/README.md)：当前操作说明、架构契约、资源来源与版本证据。
- [贡献指南](CONTRIBUTING.md)：工作区命令、变更边界与提交要求。
- [发布说明](docs/RELEASE_GUIDE.md)：签名、版本编号与安装包发布。
- [安全说明](SECURITY.md) · [支持与反馈](SUPPORT.md) · [后续方向](ROADMAP.md)。

历史交付、竞赛材料和原始设计保留在文档归档中，不作为当前运行入口或自动执行计划。

## 来源与许可

本项目在 [CurryHeng/KeLing_ICT](https://github.com/CurryHeng/KeLing_ICT) 基础上继续开发，当前由 [Hyhyhyyy/KeLing4.0](https://github.com/Hyhyhyyy/KeLing4.0) 维护，代码采用 [MIT License](LICENSE)。当前华文中宋的来源与用户嵌入授权确认见[字体说明](assets/fonts/README.md)，不属于代码的 MIT 授权范围。旧版 Noto Serif SC 的 [SIL Open Font License](apps/android/app/src/main/assets/licenses/noto-serif-sc/OFL.txt) 与[来源说明](apps/android/app/src/main/assets/licenses/noto-serif-sc/SOURCE.md)保留供历史追溯。视觉和开发使用 AI 辅助，当前资源来源保留在仓库中，已弃用的世界观资料单独留存于本地归档。
