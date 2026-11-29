# 教学回应拒绝原因诊断

2026-11-29，4.5.0 正式入口的一次节点迁移讲解返回 `TEACHBACK_INVALID_RESPONSE`。只读平台日志确认模型流正常结束，用时 29,386 ms，正文 7,989 字符；可读取的 capability 输出只有截断前缀。前缀内两项引用均为该次学生原文的连续子串，但尚未包含最终 `review` 和 `nodeAssessment`。因此无法回溯此次确切拒绝字段，也不能宣称它是超时、传输故障或已定位的提示词问题。该失败历史保留，脱敏原诊断位于 `.cache/learning-state-20261129/positive-transfer-diagnostic.safe.json`。

为下一次真实核验添加有限诊断，不修改通过条件：

- `teachbackModel.ts` 将原有拒绝位置分类为 JSON 解析、字段结构、引用对应、原文不符、缺当前讲解引用、资料编号、步骤形状、多问、节点不符、观察项缺失/重复、通过结论矛盾、本轮证据缺口、讲解与资料依据缺口。
- 诊断仅包含固定 `stage/reason`、允许的字段路径与整数下标、固定校验 issue code。不保留模型原始响应、引文、模型提供的未知字段名称、Zod 错误原文、学生正文、网址或凭据。
- `teachback.ts` 将上述有限字段保存到内部 AgentRun 的 `validationFailures[turnId]`，并记录 `TEACHBACK_RESPONSE_REJECTED`。公开会话仍使用原 `TEACHBACK_INVALID_RESPONSE`，仅把固定中文原因显示给用户；内部诊断不进入公开会话响应。
- 学生原文仍按原教学档案功能保存，失败不推进步骤、不保存失败模型为成功助教回应、不写入节点掌握证据。既有失败记录不会覆盖或删除。

本次未改变提示词、模型、4,000 输出预算、审核阈值、引用要求、空 review 占位兼容规则或重试次数。代码只修改两个原教学模块及其测试。

TypeScript 检查通过。沿原隔离 SQLite runner 选择 `teachback.test.cjs` 和 `learningProgress.test.cjs`，**32 项通过、0 失败**，耗时 10,577.6 ms；原 runner 文件未修改。新增两项回归验证具体安全类型/字段路径、未通过回应仍被拒绝、内部诊断与公开固定文案、不泄露模型敏感标记或学生正文到诊断日志。原 JSON 解析回归也校验独立 `JSON_PARSE` 分类。未调用模型、未访问生产数据库；日志 `.cache/teachback-diagnostics-tests-20261129.log`。

这些测试验证诊断与已有严格规则的一致性，不证明此前失败已修复。后续部署及真实重发结果应分别记录。
