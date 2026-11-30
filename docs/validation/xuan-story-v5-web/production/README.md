# 瀛寰 v5 生产浏览器验证

- 发布：7713990636156193795，发布状态 finished；本轮为只读游客验证。
- 地址：https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg
- 最终结果：66 项检查通过，页面运行异常 0，失败 0。详见 `evidence.json`。
- 覆盖：1440 / 390 宽度、九幕单段与共享 JSON 精确对照、指南九段同源、200% 字号滚动、键盘焦点循环与恢复、正常打字与减少动效、18 个主要路由。
- 星槎导航及标题图标已分别等待 Image.decode 完成；两处均成功，详见 `icon-evidence.json` 与 `390-xingcha-icons.png`。截图已人工审阅。
- 初跑遇到一次测试竞态：手机端跳转指南后固定等待 300 ms 时，懒加载页面尚未挂载，读取到上一页面。已仅修正 `apps/web/tests/storyBrowserCheck.cjs`，等待 `#guide-world .guide-world-scenes > p` 挂载后再比较；应用源码与发布构建未修改。最终用落盘脚本复跑通过。

复现（从仓库根目录执行 PowerShell）：

```powershell
$env:PLAYWRIGHT_MODULE = '已安装的 playwright 模块绝对路径' # 本地可解析 playwright 时无需设置
$env:STORY_TEST_BASE = 'https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg'
$env:STORY_TEST_OUTPUT = 'docs/validation/xuan-story-v5-web/production'
node apps/web/tests/storyBrowserCheck.cjs
```

未登录真实账号、未调用 AI、未提交外部写操作；未启动或留下本地 Preview 服务。
