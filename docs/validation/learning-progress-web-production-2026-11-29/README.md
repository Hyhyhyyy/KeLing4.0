# Web 4.5.0 生产计时只读回验

本目录记录 **4.5.0-learning-rc1**（release `7713603831221947418`）的真实线上页面，不使用接口替身。验证账号正常登录后只读打开课程；本脚本未启动、暂停、停止计时，未发起模型调用、作答或编辑节点。计时由主线程在另一客户端操作。六张图片均为完整视口，已逐张检查。

课程为“学习记录验证 · 二分查找”（`3f2c3552-bfc0-45d7-aea6-0169be8e1d50`）。运行中桌面实际显示 `00:02:24`，390 px 手机显示 `00:02:25`。停止后重新正常读取，课程 API 返回 `totalStudyMs = 208471`，即 **3 分 28.471 秒**；页面汇总按整分钟显示 **3 分钟、1 次学习**，毫秒余量仍保存在服务端。活动计时查询返回空，页面恢复“开始学习”。这些数值不等于开始到截图的墙上时钟间隔，也不把不同时间的课程快照与秒表值相加。

当时页面显示 **已点亮 0/3、0%**。此组证据没有有效节点教学通过结果，不能作为未来 4.5.1 的正向或反向教学回看证据。截图中的顶部“游客试用”是登录账号可点击的入口，不是当前处于游客模式。

读回前后，节点完整数据与掌握度响应的规范化 SHA256 相同；接口记录中除正常登录外写入次数为 0，页面异常为 0。这里独立确认了 Web 的服务端读回；[同期 Android 记录](../learning-android-production-2026-11-29.md)还记录了运行、暂停以及停止后“3 分 28 秒”的显示，属于同一次跨端计时观察。全部验证浏览器已关闭。

## 真实画面

- [运行中 · 桌面](running/course-time-desktop.png) · [运行中 · 390 px](running/course-time-mobile.png)
- [停止后按钮 · 桌面](stopped/course-time-desktop.png) · [停止后按钮 · 390 px](stopped/course-time-mobile.png)
- [已保存汇总 · 桌面](stopped/saved-time-desktop.png) · [已保存汇总 · 390 px](stopped/saved-time-mobile.png)
- [运行中安全记录](running/evidence.json) · [停止后安全记录](stopped/evidence.json) · [文件校验清单](manifest.json)

## 复核范围

[只读脚本](production-readonly.cjs)需要 Playwright、专用验证账号私有凭据和课程目标配置。脚本读取本机私有文件，不含账号密码或令牌；显式设置 `KELING_ALLOW_PRODUCTION_READBACK=1` 后才允许运行。`KELING_CAPTURE_MODE=running` 或 `stopped` 选择观察模式；配置中的 `expectedVersion` 应与待核部署一致，版本不符会停止。脚本不会重新创建已结束的计时状态，因此重新执行不能复现本目录过去的运行时刻。

未复制 `before/after.private.json`、账号文件、模型输出或日志。本目录不宣称 4.5.1 已上线或节点教学已通过；后续新版证据应单独记录版本和结果。
