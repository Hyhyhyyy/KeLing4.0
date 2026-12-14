# 课灵核心 AI 工作流部署说明

本地改造基线为 0bfd7bf。原计划与复盘继续使用已发布的运行时。新增能力按下表逐项验收，云端工作流发布、模型授权和两端真实调用仍待完成。

## 服务端配置与回滚

在验收环境设置 AGENTARTS_CAPABILITIES，以英文逗号列出要测试的 action。每项使用 AGENTARTS_<大写动作>_URL 与 _KEY，分别填写该工作流的 HTTPS 调用地址和入站密钥。_MODEL_ID 与 _VERSION 用于记录核实过的模型和版本。未填模型时界面使用工作流标识。仅在服务端秘密管理中配置密钥。线上切换时部署更新后的服务端及 Web，并按需分发新版 Android。妙搭托管使用仓库脚本 scripts/prepare-miaoda.cjs 准备服务端和网页。移除单项 action 并重载服务即可恢复该能力原路径。

规划保留 PLANNING_PROVIDER=agentarts 与现有 AGENTARTS_RUNTIME_URL、AGENTARTS_API_KEY 和上下文配置。公共聊天需 TRIAL_AI_ENABLED=true。教学和附件分别通过 AGENTARTS_TEACH_PUBLIC、AGENTARTS_ATTACHMENT_PUBLIC 控制游客开放。绘图还要填写 AGENTARTS_ARTWORK_HOSTS，以逗号分隔受信图片域名。按账号或课程选择已有资料，向量模式选 agentarts-embedding 及对应模型。个人自选模型、个人密钥与已有会话仍遵循用户选择。

## 新工作流字段

开始节点的 action、payload、requestId 都是字符串。按 action 路由，将 payload 解码为 JSON。把模型约束放在系统指令，将资料和附件作为输入数据。结束节点暴露名为 result 的自定义输出，内容为下表约定的 JSON。服务端读取成功的 workflow_finished 和 end，并继续执行原业务校验。计划工作流沿用 plan 输出。

| action | payload | result |
|---|---|---|
| planet | input 含主题、基础、目标、题量和检索资料，instructions 为生成要求 | 完整星球草稿，资料不足返回 topicSupported=false |
| question | 原题、课文、修改要求及来源 | 一道完整题目对象 |
| similar | 母题、课文、要求、检索资料 | questions 数组，恰好两道同类题 |
| review | draft、审核范围、格式修复信息、审核指令 | reviewedQuestionIds、reviewedRegionIds、reviewedNodeIds、issues、orderingChecks |
| search | query | results 含实际 url、title、summary，可带 publish_time |
| chat | messages、maxOutputTokens | content 字符串，用于对话、资料问答及调用同一文字接口的建议 |
| teach | 教学消息和输出预算 | content 字符串内含教学状态机要求的 JSON |
| attachment | format、base64 | text、parserVersion、extraction。DOCX 使用 text，PNG/JPEG 使用 vision |
| visual | 主题、释义、检索证据、调整要求及可选反馈 | PlanetVisualDesign，见 learning/planetVisual.ts |
| references | sources 含 id、url、title | 数组，每项含 sourceId、pageUrl、imageUrl、alt |
| artwork | prompt、referenceImages | url，返回可取回的实际图片 |
| embedding | texts 数组 | data 数组，每项含从零开始的 index 及 embedding 数值数组 |

星球、单题、相似题、审核与视觉的详细字段可对照 deploy/miaoda/server/capabilities 中对应文件的 formValue.jsonStructure 和服务端校验器。华为侧需配置真实联网搜索、图片读取与生成、文档解析和向量服务。记录实际服务和外部依赖。支持时间、配额、模型以及图片使用权由资源负责人核实。

## 验收

先用合成资料跑内容、教学、图像分支，再用独立账号在 Web 和 Android 完成同一课程的创建、练习、教学、笔记、计划确认和复盘。核对资料不足、拒绝授权、限额、取消、断流和重试。以服务端 AGENTARTS_CALL 的 session、可用的 taskId / executionId 与控制台记录对应。received 表示已收到输出，业务成功还须通过校验并在应用显示结果。完整样本和记录项目参照交接包 03-验收与回传.md。
