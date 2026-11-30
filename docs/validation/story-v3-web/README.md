# 故事与全应用文字：Web 实际界面检查

对应 4.7.1-story-rc1。本地构建后以 Chrome 无头浏览器检查，未登录真实账号、调用模型或写入线上数据。

[结构化证据](evidence.json)记录 54 项结果：1440 与 390 宽度下的四幕、18 个页面、200% 字号、键盘焦点循环与恢复、旧已读标记升级、正常打字与减少动画模式。所有检查通过，未捕获页面脚本错误。

实际审阅桌面、手机、第三幕长文、放大字号、个人形象、舱居、指南截图。手机双列卡片展开典故时曾过窄，修正为展开卡片占整行后重新构建、复检和截图。关键样例：[手机故事](390-story-1.png)、[放大字体](390-large-story.png)、[展开典据](390-lore-open.png)、[指南步骤](390-guide-steps.png)。

可用 `PLAYWRIGHT_MODULE` 指向已安装的 Playwright 模块，运行 `node apps/web/tests/storyBrowserCheck.cjs`；默认本地地址为 `http://127.0.0.1:4173`，可用 `STORY_TEST_BASE`、`STORY_TEST_OUTPUT` 指定入口和输出。测试使用游客空间，不能代替真实账号同步或模型效果验收。
