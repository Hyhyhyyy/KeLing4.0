# 4.6 生产只读回读：课程刷新与教学档案

正式入口的 `4.6.0-media-rc1`，release `7713647943895534538`，template `8681965`，source `0a963d3`。实际脚本主资源为 `index-DaVWC_r-.js`，版本经设置页及 `/api/health` 双重核对。本组使用专用验证账号正常登录，没有模拟响应、模型调用或业务数据写入。

课程页只进行一次完整刷新。该刷新阶段记录到的 8 个 API 请求全部返回 200，包括课程详情、课程列表、知识节点和掌握度；页面未出现“课程未能刷新”。整次 core 回读捕获 90 个 API 响应，均为 200，0 次请求失败、0 个页面 JavaScript 错误。本次只能说明这个版本和这个时间窗未复现旧问题，不能倒推此前失败原因或保证长期网络可用。

课程仍为 **1/3 个节点点亮**，累计 **208471 ms，即 3 分 28.471 秒**，统计区显示 3 分钟、1 次学习；没有活动计时会话。课程、掌握度和知识节点在回读前后的完整规范化哈希一致。

两份既有真实教学记录仍分别返回 `demonstrated`（正向，version 9）与 `insufficient_evidence`（反向，version 7）。两份记录的完整规范化哈希与此前 Web / Android 回读相同。页面保留正向记录中早先失败的讲述，没有删除失败历史；反例仍显示“这个知识点还需补讲”。这验证了真实记录读取与旧数据兼容，未重新测试模型生成。

| 记录 | SHA-256 |
| --- | --- |
| 正向教学档案 | `0ce2aef6cbf468342e5fb0785b9d7580fdc07b0c6b5ed783dc0dafa6973ef42a` |
| 反向教学档案 | `2c3dec942fe1acc115706196b6daaaae6eed4ba824ba89d54623463af70e6bf3` |
| 当前掌握度 | `40523c489bc15a27d018265d5a03f49588b7b2dbed1de014e4ca29c27b352884` |
| 当前知识节点 | `94a3c3ef53bcc721cd8899849be9df443aa228272984222a8e966f14bad21df3` |

## 完整画面

- 统计稳定画面：[桌面](course-stats-stable-desktop.png)、[390px](course-stats-stable-mobile.png)
- 首次刷新画面：[桌面](course-refreshed-desktop.png)、[390px](course-refreshed-mobile.png)
- 正向回看：[桌面](positive-review-desktop.png)、[390px](positive-review-mobile.png)、[手机完整长页](positive-review-mobile-full.png)
- 反向回看：[桌面](negative-review-desktop.png)、[390px](negative-review-mobile.png)、[手机完整长页](negative-review-mobile-full.png)

首次桌面统计截图恰逢入场淡入动画，因此另一次正常登录后仅重新打开课程、等待有限动画结束补拍两张稳定画面，没有再次刷新或提交教学。两次浏览器均已关闭。截图未裁剪，已逐张查看；内部 `AI_PLANET` 等标记没有显示。顶部账号展示文字不能作为游客模式证据，本组是经正常账号登录的读取。

## 追溯

[核心安全记录](evidence.json)含请求阶段、脱敏路由、状态码及前后哈希；[补拍记录](photo-evidence.json)单独标明只拍画面。原始课程及教学响应只留在忽略目录的 `.private.json`，未复制到文档。

[核心脚本](readonly.cjs)和[补拍脚本](stats-photo.cjs)均禁止除正常登录外的 API 写入，核心脚本有明确发布门禁。运行仍需受保护的专用账号文件和已完成发布的目标配置。文件摘要见 [manifest](manifest.json)。新附件及题面材料将另作实际生产记录，不与本组旧档案回读混称。
