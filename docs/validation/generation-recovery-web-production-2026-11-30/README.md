# 4.6.2 正式恢复入口回读与窄修证据

最终正式热修复 `7713781831874939905`（源 `8fa2d9bc4df27e2e224eaafb765be85172328482`，同版 4.6.2-recovery-rc1，实际主包 `index-Uh3otRXA.js`）已完成只读回验。存储基础“入门”与网页可见值一致，星芽图集实际加载 1254×1254。28 个 API 响应全部 200，无请求失败或页面异常；除正常登录外 0 业务写入、0 模型调用。

原固定课程仍为 1/3 点亮、`208471 ms`；课程/节点/掌握汇总与两份原正反教学档案的哈希保持不变，报告也仍与 Android 原始记录一致。未读取主线程本轮新教学会话。实际证据见 [最终安全记录](final-release/evidence.json)，所有验证浏览器已关闭。

- [恢复原值：桌面](final-release/restored-level-desktop.png)、[390px](final-release/restored-level-mobile.png)
- [星芽与恢复面板：桌面](final-release/restored-recovery-desktop.png)、[390px](final-release/restored-recovery-mobile.png)
- [真实待探索列表](final-release/pending-reports-desktop.png)、[手机列表](final-release/pending-reports-mobile.png)、[完整页面](final-release/restored-full-page-desktop.png)

最终 8 张完整画面均已逐张查看；首轮发现和本地修复证据继续保留在下面，不覆盖历史失败。

首轮正式发布 `7713776946010934295`（源 `5d4bdfa`，4.6.2-recovery-rc1）使用专用验证账号正常登录。仅 GET 与普通登录，未生成星球、未提交报告、未修改课程或教学档案。104 个 API 响应均为 HTTP 200，无请求失败或页面异常；这不等同于所有界面检查通过。

真实账号报告可在待探索列表读到并恢复主题、auto、12 题、空目标和两条资料链接；报告 SHA-256 为 `73a8aa10775454223ec856eeff2de0263f75bee5af3fcf1b2447a0f3030c07da`，与 Android 报送后的原记录一致。原课程仍为 1/3 点亮、`208471 ms`，课程/当前节点/掌握汇总及正反教学档案的规范化哈希均与 4.6.1 相同。[实际网络与数据证据](first-release/evidence.json)。

首轮发现：报告原基础为“入门”，恢复下拉却显示“初学者”。因此首轮 UI 验收明确为未完全通过，保留原截图，不把后续本地截图冒充线上修复结果。

- [真实待探索列表：桌面](first-release/pending-reports-desktop.png)、[手机](first-release/pending-reports-mobile.png)
- [真实恢复表单：桌面](first-release/restored-recovery-desktop.png)、[手机](first-release/restored-recovery-mobile.png)
- [原课程统计与节点](first-release/course-refreshed-desktop.png)、[真实正向档案](first-release/positive-review-desktop.png)、[真实反例](first-release/negative-review-desktop.png)

恢复区首次截图中的吉祥物为空框。后续只读资源检查确认规范化的 `/stellar/mascot_mentor.png` 返回 200、有效 PNG，浏览器能加载出 1312×1199 图像；不能将早先空框认定为永久缺失资源。[资源核对](first-release/mascot-readonly.json)。初次截图未显式等待该图解码。

本地窄修为非预设基础增加原值选项，不静默映射；吉祥物改用页面已有 `TitleMascot` 图集组件，无新增图片上传。[合成恢复回归](local-hotfix/restored-level-evidence.json) 验证“入门”和“小学五年级”可见值均等于原值、图集真实加载、0 写入/0 模型。TypeScript 与目标 ESLint 通过。桌面/390px [图集](local-hotfix/restored-sprite-desktop.png)、[手机图集](local-hotfix/restored-sprite-mobile.png)、[手机原值](local-hotfix/restored-custom-level-mobile.png) 已实际查看。

本地窄修与其后的正式回验分别记录，文件摘要见 [manifest.json](manifest.json)。未归档账户凭据、完整私有响应或 `.log`。
