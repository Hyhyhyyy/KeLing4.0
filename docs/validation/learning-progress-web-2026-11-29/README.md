# Web 学习计时与逐点教学验证（2026-11-29）

这组证据使用本地实际 Web 源码、真实共享 X6 图谱组件及隔离的合成 API 响应。没有访问生产账户，没有调用真实模型。模拟的教学判断仅验证界面展示和数据接口，不证明模型判断质量。页面顶部“游客试用”是现有导航入口，本组运行于合成账号状态；不是游客或线上证据。

## 当前行为

- 课程、已保存星球及任务共用一份计时会话。只有点击开始才计时；暂停、继续、停止通过新计时接口，任务完成不重复传入时长。账号从服务端恢复，多个面板共用 20 秒轮询，后台页面暂停轮询。
- 秒表使用服务端快照加本机单调时间增量。停止 35 秒显示“已记录 0 分 35 秒”，余秒不被当作未记录；课程不足一分钟使用具体秒数。
- 游客计时留在当前页面会话。按毫秒跨次累计，以北京时间零点拆分日历；旧任务自述仍保留，但不计入新计时总量。
- 教星芽选择实际课程节点 ID。节点内容未变且教学核对有通过证据，才计入点亮数；添加、删除或修改节点后重新计算。
- 已保存星球显示当前课程图谱及点亮状态。未确认生成预览仍使用草稿图谱，不显示掌握状态。
- 教学等候时切换回练习，原题未提交的输入保留。原题出题、提交与判定不变。

## 可追溯证据

- [隔离 UI 脚本](verify-learning-ui.cjs)、[UI 结果](evidence.json)：13 张完整视口截图；0 页面异常，0 外网请求。只有 1 次合成开始、暂停、停止、1 次合成教学提交、1 次合成添加节点。
- [课程手机计时](course-timer-running-mobile.png)、[暂停](course-timer-paused-mobile.png)：显式按钮、时间和小屏布局。
- [图谱选中节点](graph-node-teach-mobile.png)、[进入指定节点教学](graph-node-selected-teaching-mobile.png)：实际共享图谱 teachRequested 事件和真实节点 ID 映射。
- [已保存星球当前图谱·手机](saved-planet-current-graph-mobile.png)、[桌面](saved-planet-current-graph-desktop.png)：测试草稿中有 4 个旧节点，页面只呈现当前课程的 2 个节点、点亮 1/2。
- [教学等候](node-teaching-pending-mobile.png)、[追问](node-teaching-followup-mobile.png)：原练习输入保留，首轮讲述不会自动点亮节点。
- [新增节点后 1/3](graph-added-node-denominator-desktop.png)：分母随当前图谱变化；编辑器无手动掌握度滑块。
- [合成教学回看·手机](node-evidence-review-mobile.png)、[桌面](node-evidence-review-desktop.png)：概念、原因与迁移三个依据项。它们由明确合成状态提供，不是真实模型结果。

## 自动检查

- Web 回归：123/123 通过（24 基础 + 99 工作区）。新增 11 项覆盖毫秒与跨日累计、一个未结束计时、设备时钟变化、冲突读回、账号切换、单轮询、节点变更失效、实际节点请求和游客签名边界。
- 构建：TypeScript 和 Vite 通过；主入口 index-DSo1UZGv.js，Planets-CMNzlAzl.js；共享图谱 editor-EIFBOCLQ.js。
- Lint：0 错误、26 项既有类型警告；新增钩子警告已消除。

原始日志仅保存在 `.cache/learning-web-20261129/web-tests.log`、`lint.log`、`build.log`，摘要和 SHA256 见 [manifest.json](manifest.json)。

最终一致性修复另经 [只读图谱烟测](graph-smoke.json) 与专项回归：教学档案按实际节点过滤；旧区域记录单独只读回看；游客节点变更后旧课不能继续提交；图谱合并必须匹配内容指纹才点亮。该烟测确认组件按课程重建后，节点按钮、教学目标和返回图谱仍一致，0 写入。

## 复现

启动 Web 开发服务到 127.0.0.1:5188，使用可用 Playwright 运行本目录 verify-learning-ui.cjs。脚本把 /api 请求完全隔离为合成数据，所有截图为完整视口，没有裁剪。证据输出仍在 .cache/learning-web-20261129。运行 npm run test:web、npm run lint 和 npm run build --workspace=keling-web 可复查检查结果。

本目录不宣称已部署，也不宣称真实新节点已由模型判定通过。后续生产计时及教学核验由主线程统一安排，不能与这里的合成证据混淆。前一轮加载文字、游客徽章与冗余标记清理证据另存 ../loading-feedback-web-2026-11-29/。
