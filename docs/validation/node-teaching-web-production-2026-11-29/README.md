# 节点教学与当前星图 · 4.5.1 真实读回

本目录来自公开应用 **4.5.1-learning-rc2**，release `7713618343131220987`（source `5830de98b6c324cddd522a94e846c66e7d912caf`）。观察时间为 2026-11-29 15:53–15:54 UTC。正常登录专用验证账号，只读既有课程及教学档案，没有模拟响应，也没有发起模型请求、作答、计时或节点修改。

课程“学习记录验证 · 二分查找”的三个当前节点中，“二分查找的搜索不变量”对应档案 `tb_73b6e789075fac57a8f7f7f27b36085491a84a60`，当前 version 9、review、CURRENT，模型评估为 `demonstrated`；“有序性与适用条件”对应档案 `tb_5465382b5b2113a2a275e543efd47f6a78f282fc`，评估为 `insufficient_evidence`。页面分别显示“本轮已形成节点讲解证据”和“这个知识点还需补讲”，并保留概念、原因与边界、新情境的依据与不足。这是本次两份实际档案的结果，不代表模型判定的普遍准确率或学习者能力认证。

课程刷新后显示 **33%、3 分钟、1 次学习**，课程星图显示 **1/3**，当前 X6 图谱中只有上述正向节点已点亮，其余两个仍待教星芽。课程 API 的精确时长为 **208471 ms**，活动计时为空。节点数据与掌握度数据在本次读回前后的规范化 SHA256 相同；两份教学档案重复 GET 的哈希也保持一致。此前 1/3→1/4→1/3 的节点增删由主线程验证，本脚本只观察最后稳定的 1/3，没有重做修改。

## 画面与记录

- 刷新后课程：[桌面](saved-stats-refreshed-desktop.png) · [390 px](saved-stats-refreshed-mobile.png)
- 课程星图：[桌面](starmap-course-desktop.png) · [390 px](starmap-course-mobile.png)
- 当前知识图谱：[桌面](current-graph-desktop.png) · [390 px](current-graph-mobile.png)
- 正向回看：[桌面完整视口](passed-node-review-desktop.png) · [手机完整视口](passed-node-review-mobile.png) · [桌面全页](passed-node-review-full-desktop.png) · [手机全页](passed-node-review-full-mobile.png)
- 证据不足反例：[桌面完整视口](not-passed-node-review-desktop.png) · [手机完整视口](not-passed-node-review-mobile.png) · [桌面全页](not-passed-node-review-full-desktop.png) · [手机全页](not-passed-node-review-full-mobile.png)
- [安全证据](evidence.json) · [只读复核脚本](production-readonly.cjs) · [文件校验清单](manifest.json)

14 张截图均为完整视口或完整网页，没有裁剪拼接，已逐张查看。全页截图如实保留当时固定导航栏所在位置。课程内部标记 AI_PLANET / SAMPLE 没有显示。

## 已观察到的限制

正向档案的全页截图顶部出现过“课程未能刷新”的提示；教学回看、当前点亮状态与随后独立 GET 均成功。此次脚本没有逐项记录 HTTP 响应状态，因此不能确定该次刷新提示的原因。JavaScript 页面异常为 0，不能据此声称所有网络请求都通过。此画面保留，后续单次只读刷新检查另记结果。

已点亮节点旁的“教这一点”按钮在本次版本中被挤成竖排。后续局部样式修复另行验证，本组截图不替换为本地修复画面。

初次脚本准备阶段因开场故事晚出现挡住登录按钮而停止，尚未提交登录或教学；通过正常“跳过故事”恢复。完成验证的脚本除正常登录外业务写入为 0、模型调用为 0，验证浏览器已关闭。私有账号、完整 before/after 响应、私有教学原始响应及日志没有复制进本目录。历史 4.5.0 的 0/3 计时画面仍见[先前记录](../learning-progress-web-production-2026-11-29/README.md)，不与本次混用。
