# 学习星芽与星舰记录仪 · Web 视觉验证

本组为本地 Vite 页面与明确隔离的合成 API 数据，不能作为线上学习结果、模型质量或真实账号记录的证据。桌面 1440 × 1000、手机 390 × 844，共 19 张完整视口截图；均已逐张查看，没有裁切截图。顶栏「游客试用」是合成登录环境的显示，非本轮游客功能验证。真实模型调用、生产数据写入和外部请求均为 0。

## 改动

复用已存在的 `title_mascots.webp`：指南针星芽用于学习导航，笔记星芽用于探索练习，读书星芽用于讲义、教学与学习中状态，时钟星芽用于记录仪和任务时长。当前知识星图、学习远航、任务空态和课程空节点也使用相应形象。装饰图不进入无障碍名称，不新增图片生成或下载。

模块统一称「星舰记录仪」；按钮为「开启星舰记录仪」「暂停记录」「继续记录」「结束并保存」，说明为「开启后记录学习时长，线下自学也可使用」。相关任务入口和使用指南同步名称。原数据字段、请求格式、显式开启规则、作答判定及教学调用逻辑不变。

## 代表画面

| 状态 | 桌面 | 手机 |
| --- | --- | --- |
| 学习中与时钟星芽 | [桌面](recorder-learning-desktop.png) | [手机](recorder-learning-mobile.png) |
| 学习三阶段入口 | [桌面](learning-navigation-desktop.png) | [手机](learning-navigation-mobile.png) |
| 探索练习 | [桌面](practice-mascot-desktop.png) | [手机](practice-mascot-mobile.png) |
| 教星芽 | [桌面](teaching-mascot-desktop.png) | [手机](teaching-mascot-mobile.png) |
| 当前任务时长 | [桌面](task-active-desktop.png) | [手机](task-active-mobile.png) |
| 任务空态 | [桌面](tasks-empty-desktop.png) | [手机](tasks-empty-mobile.png) |
| 课程空节点 | [桌面](course-empty-nodes-desktop.png) | [手机](course-empty-nodes-mobile.png) |

另存 [闲置](recorder-idle-desktop.png)、[暂停](recorder-paused-mobile.png)、[已保存](recorder-saved-mobile.png)、[教学等待](teaching-reading-mobile.png)、[减少动态效果](teaching-reduced-motion-desktop.png)。

## 验证与复现

[主脚本](verify-ui.cjs)验证原 start → pause → resume → stop 请求顺序、结束后 35 秒记录、三阶段图集位置、真实素材解码、390 px 无横向溢出，以及教学等待期间原练习未提交文本保留。[补充脚本](verify-supplement.cjs)验证任务开始/继续名称、任务时钟与课程空态；其业务请求数为 0。主脚本中所有计时和教学 POST 都由本机 route 合成响应，不连接模型或生产环境。浏览器均由 finally 关闭。

从仓库根目录启动 `apps/web` 的 Vite 到 `127.0.0.1:5191`，设置本机 Playwright 的 `NODE_PATH` 后分别运行两个脚本。输出仍写入 `.cache/study-visuals-web-20261130`。[主结果](evidence.json)、[补充结果](supplement-evidence.json)、[文件与源码 SHA256](manifest.json)供复核。

相关星球、教学、旅程测试 63 / 63 通过；Web 构建通过；lint 0 errors、26 个既有 warnings，本轮未增加。原日志仅保留于 `.cache/study-visuals-web-20261130/{tests,build,lint}.log`，本目录不存日志或凭据。最终发布后的真实只读检查另行归档。

正式发布后已完成独立[4.6.3 真实只读验收](production/README.md)，与本页合成状态分开记录。
