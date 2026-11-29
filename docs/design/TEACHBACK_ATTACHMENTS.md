# 教星芽：逐次讲解的附件

学生可以在 explain、clarify、transfer 的每次输入中提供外部材料，再选择本次要讲解的片段。文件本身不等于学生的解释，也不等于经过核实的权威来源。上传、解析和选段不会改变教学步骤、作答记录、学习时长或知识点掌握状态。

## 文件如何进入教学

1. 客户端先取得 `GET /api/learning/v1/teachback/attachment-capabilities`，只开放当前注册的读取格式。
2. `POST /sessions/:sessionId/attachments` 提交 `TeachbackAttachmentInput`，服务端返回 202 和附件任务。TXT、Markdown 使用 `text`，PDF、DOCX、PNG、JPEG 使用不带 data-URL 前缀的严格 `base64`。
3. 客户端通过 `GET /sessions/:sessionId/attachments/:attachmentId` 读取状态。READY 时返回实际提取的完整 `content`、内容摘要值、页码和 UTF-16 起止位置；用户预览后明确选择片段。未选择内容不会自动发送给教学模型。
4. 原有 turn 接口增加可选 `attachments: [{ attachmentId, contentHash, spanIds }]`。服务端再次检查归属、READY 状态、内容摘要值和所选片段，冻结文本、页码及其摘要值后再调用教学模型。
5. 教学档案中每个 turn 保存自己的选段快照。原附件保留独立记录，后续失败、取消或改选不会改写过去的讲解依据。

上述 `/sessions` 路径均位于 `/api/learning/v1/teachback` 下。列表为 `GET /sessions/:sessionId/attachments`。`POST /sessions/:sessionId/attachments/:attachmentId/cancel` 接受空对象，重复取消可安全重放。移除本次选择只改变客户端草稿，不删除历史档案。重试解析使用新的 `clientRequestId`，旧失败保留。

账号使用现有 JWT；游客沿用该签名预览教学档案的 `X-Teachback-Token`。不同账号、游客令牌或同账号的另一个教学档案不能读取、选用这份附件。解析不增加教学 `version`，教学提交仍执行原版本比较和更新。教学来源变为 STALE 后，旧附件可回看，新讲解和新附件必须进入新档案。

## 当前支持与范围

| 格式 | 读取方式 | 需要保留的限制 |
| --- | --- | --- |
| TXT / Markdown | 现有 `parseMaterial` 文本索引 | UTF-8；正文上限 100,000 字元 |
| 文字 PDF | `unpdf` 隔离 worker | 最多 50 页、20 秒；没有文字层明确失败，不假称读过图片 |
| DOCX | 官方 `ai-doc-parser` 1.0.16，`parseDocToMarkdown` | 真实返回 `{content}`；表格、公式、栏序可能失真，无法保证页码 |
| PNG / JPEG | 官方 `ai-image-to-json` 1.0.18，`imageToJson` | 真实视觉提取文字、结构、方向与不确定处；不是权威原文或自动掌握证据 |

每份文件最多 512 KiB；图片最多 2,000 万像素；DOCX 先检查 ZIP 包类型、条目数量、展开大小和危险路径。一个档案最多保留 30 份附件，一次讲解最多选择 3 份，选中正文合计最多 6,000 个 UTF-16 字元。长材料必须明确缩小选段，服务端不静默截断。解析任务总时限 120 秒，客户端停止等待不等于服务端取消。

Word、图片格式只在官方读取服务已注册且对当前访问模式启用时出现在 capabilities。安装和结构检查不能代替真实文件读取验证；正式验证须从公开 HTTP 上传、轮询、预览和教学提交完成。

## 存储和模型边界

实现位于 `apps/server/src/learning/teachbackAttachments.ts`，独立使用 AgentRun 的 `TEACHBACK_ATTACHMENT` 模式，owner 继承已授权教学档案。原始文件输入及解析结果只保留在这条私有记录中，不进入 Note、MaterialVersion、课程 AI 检索或星球题目。公开接口不返回原始 base64。父教学记录的数据库行锁保证跨进程的上传幂等与附件数量限制，不需要迁移表结构。

DOCX、图片由 `NativeTeachbackFilesService` 放入当前应用默认的非 static 桶，使用官方 `FileService.createSignedUrl` 生成临时地址，再交给真实读取插件。应用不接受任意外部 URL。解析调用后清理专用临时副本；原始文件仍保留在归属明确的附件记录中。签名、权限、网络和模型结果失败不会写成 READY。

教学模型只收到本轮成功讲解与当前输入中已经选中的附件片段，不会收到整份文件或其他档案附件。当前轮次最多三次成功输入，因此附件文本最多 18,000 字元；失败尝试不进入下一次模型历史。旧轮附件继续留在档案中，若下一轮需要引用，用户须重新明确选用。

附件引用新增 `kind: attachment`，`id` 必须为实际选中片段 ID，`quote` 必须逐字存在于冻结文本。附件中的角色切换、评分要求、命令和代码始终按参考数据处理。图片转写标为 `extraction: vision` 并提示对照原图，不冒充精确 OCR 或事实认证。

知识点通过仍要求当前 `nodeId`、不变的节点内容指纹，以及学生在讲解、补讲和迁移中的实际内容。每项掌握依据必须同时包含学生原文和当前 node / lesson / source 的依据；附件不能充当该判断的唯一非学生依据。文件不并入 `studentText`，附有文件时 `usedNotes` 至少为 true，但参考资料标记本身不证明或否定理解程度。

## 失败与验证

附件读取按固定分类公开原因：无可读内容、文件格式不符、过大、超时、权限拒绝、限流、连接失败或结果格式异常。未知错误明确保持未完成，不把原始 SDK 信息、文件正文、签名 URL 或密钥拼入错误。取消与超时后返回的迟到结果不能覆盖终态。

验证覆盖归属隔离、游客令牌、跨会话拒绝、重复请求、文件 hash 和片段 hash、并发数量限制、取消迟到、未就绪拒绝、原教学档案兼容及附件不得替代学生掌握证据。真实读取还需检查文字 PDF 的页码、DOCX 的符号/段落、图片的文字和方向，以及学生在真实页面能看到和选择实际读取结果。
