# 首页问候与主图布局（2026-11-29）

本次产品修改只涉及 StellarHome.tsx 和 StellarHome.css。问候语“你好，探索者”保持横向一行，副标题另起一行；“星芽的轨道观测站”文字及框已删除。主图按右侧区域铺满，小屏采用上下布局。华文中宋、吉祥物、绘制箭头和各入口按钮保留。

这些截图来自本地真实页面配合隔离合成账号数据，不是线上效果或真实模型结果。没有模型调用或数据写入。

- [桌面完整视口](home-desktop.png)
- [390px 手机完整视口](home-mobile.png)
- [800px 平板完整视口](home-tablet.png)
- [手机长用户名](home-long-name-mobile.png)

[验证脚本](verify-home.cjs) 与 [几何检查结果](evidence.json) 记录：四种情况均为单行问候、无横向溢出、主图覆盖容器宽高；常规名字完整显示，超长名字单行省略并保留完整 title。脚本关闭开场故事后截图，所有画面已逐张查看。

TypeScript、首页定向 ESLint 与 Web 构建通过；diff --check 通过。此视觉调整未重复调用真实 AI 或运行无关生成测试。构建日志留在 `.cache/home-hero-20261129/build.log`，SHA256 和主产物摘要见 manifest.json。

尚未将本目录视为生产发布证据；新版上线由主线程统一处理。
