# 4.6.1 最终发布：既有课程只读回读

正式发布 `7713727823592639436`，源 `ca5af60a1293c991b92f361158d747f5bbad0837`。使用专用验证账号正常登录，未模拟接口、未发模型请求、未写入业务记录。课程为此前真实计时与正反教学案例；本组不证明飞盘生成成功。

课程仍有 3 个知识点，其中 1 个有效点亮；累计 `208471 ms`，界面按整分钟展示 3 分钟。正向教学为 `demonstrated`，反例为 `insufficient_evidence`。课程、当前节点、掌握汇总和正反档案的规范化 SHA-256 与先前实测完全一致，具体见 [安全证据](evidence.json) 的 `historicalComparison`。

核心回读共 92 个 API 响应，全部 HTTP 200；课程刷新涉及 8 个接口，均为 200，没有失败提示、请求失败或 JavaScript 异常。稳定统计补拍另有 [独立只读网络记录](stats-photo-evidence.json)。浏览器均已关闭。

- [桌面课程统计与实际节点](course-stats-stable-desktop.png)；[390px 课程统计](course-stats-stable-mobile.png)
- [桌面正向档案](positive-review-desktop.png)；[390px 正向档案](positive-review-mobile.png)
- [桌面反例档案](negative-review-desktop.png)；[390px 反例档案](negative-review-mobile.png)

所有图片为完整浏览器视口，没有裁剪。原始 `course-refreshed-*` 截图恰好位于入场动画期间，因此保留作时点证据，展示时采用 `course-stats-stable-*`。已逐张查看统计补拍与核心档案画面。

复现使用 [readonly.cjs](readonly.cjs) 的 `core` 模式及 [stats-photo.cjs](stats-photo.cjs)，需要本机私有目标文件与独立验证账号；凭据和完整私有响应不归档。脚本限制除正常登录外的业务写入，版本门禁为 4.6.1。文件摘要见 [manifest.json](manifest.json)。
