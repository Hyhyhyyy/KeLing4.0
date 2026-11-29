# 加载反馈、游客标识与课程文字清理 · Web 验证

本目录是 **本地产品代码 + 隔离合成接口** 的交互验证，不是线上实际模型故障或实际 AI 生成效果。没有调用真实模型，所有页面都是完整视口截图，没有裁剪拼接。课程形象为明确的测试图像替身。

## 已完成的检查

加载区域跨四次每隔 5 秒的轮换，DOM 始终只有一句文字；字重为 700、居中、没有纵向移出内容。桌面、390 px 手机与 30 px 放大字体均完整容纳文字。减少动态效果时停止换句与轨道动画；测试中服务始终报告完成 1/6，时间经过不会增加进度。

失败提示使用共享白名单原因和阶段。模拟审核超时准确显示“内容核对”与“超时”；未知 500 不凭原始错误猜测余额、密钥或配置，明确原因未确认。原主题/目标保留，失败后活动面板退出。客户端自身等待超时另作描述，不声称服务器任务已停止。图片生成降级仅在成功预览内提示，学习内容仍可确认。

游客顶部横条与重复标识已移除，右下角四字徽章在 390 px 下为 70×28 px，距右/下边缘各 12 px；正常账号无徽章。设置退出真正清除游客内存，账号退出不会在后台新建游客。显式点击“游客试用”仍能重新进入。测试过程中发现并修复了 ProtectedRoute 随 isGuest 改变重新初始化造成的退出竞态；初始化读取当前 store，保留 StrictMode 重放兼容。

课程列表/详情不再显示内部代码 AI_PLANET、SAMPLE、BINARY_TREE_SAMPLE 或冗余外观名字；真实 MATH101 代码保留。AI 课程关联记录仍在加载时，普通编辑已禁止改内部 code 或套默认星球；保存测试只发送课程名变更，底层身份字段未改。普通手工课程的外观选择器仍保留可区分的选项名称，形象重绘入口与加载提示保留。

## 证据与画面

- [加载、错误与游客断言](evidence.json) · [课程详情断言](course-evidence.json)
- [桌面第 1 帧](loading-frame-1-desktop.png) · [桌面第 2 帧](loading-frame-2-desktop.png)
- [手机第 3 帧](loading-frame-3-mobile.png) · [手机第 4 帧](loading-frame-4-mobile.png) · [放大字体](loading-large-text-mobile.png)
- [模拟核对超时](failure-review-timeout-mobile.png) · [模拟未知原因](failure-unknown-mobile.png) · [图片降级但星球可确认](artwork-warning-confirmable-mobile.png)
- [游客设置退出入口](guest-settings-exit-mobile.png) · [正常账号无徽章](account-without-guest-badge-desktop.png)
- [AI 课程桌面详情](ai-course-detail-desktop.png) · [手机详情](ai-course-detail-mobile.png) · [关联记录加载时的编辑保护](ai-course-editor-during-loading-desktop.png) · [清理后的课程列表](course-starmap-clean-mobile.png)

## 检查结果与复现

`npm run test:web` 112/112；TypeScript 检查通过；lint 0 errors、26 项既有 warnings；`git diff --check -- apps/web` 通过。原始日志在 `.cache/loading-feedback-web-20261129/web-tests.log`、`.cache/loading-feedback-web-20261129/lint.log`，摘要与 SHA256 见 manifest.json。这次未执行最终部署；后续学习时长与节点掌握需求单独继续，不以本目录声明其完成。

本地启动 Web 开发服务到 `127.0.0.1:5188`，在仓库根目录运行 [verify-mock.cjs](verify-mock.cjs) 与 [verify-course-ui.cjs](verify-course-ui.cjs)。需要 Playwright；可用 `KELING_WEB_BASE` 改入口。完整文件哈希见 [manifest.json](manifest.json)。

正式发布后的只读游客脚本 [verify-public-guest.cjs](verify-public-guest.cjs) 已准备，默认期望版本 `4.5.0-learning-rc1`，可通过 `KELING_EXPECTED_VERSION` 指定。它只正常进入游客、检查设置版本和退出，不触发生成。当前尚未运行；其将来的真实证据需另行标记，不能把本地模拟失败当作线上故障证明。
