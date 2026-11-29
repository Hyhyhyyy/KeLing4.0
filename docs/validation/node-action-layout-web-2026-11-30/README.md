# 知识点教学按钮布局

本组为本地实际 Web 组件配合隔离的合成课程与节点响应，不是生产数据或真实 AI 效果证明。生产 4.5.1 中发现的按钮竖排及课程刷新提示仍保留在 [真实教学回看记录](../node-teaching-web-production-2026-11-29/README.md)。

仅修改 `apps/web/src/pages/Greenhouse/CourseDetail.css`：节点标题可自然换行，右侧状态与“教这一点”采用固定三列网格，进度条限制为 40px，按钮文字不折行。

在 1440×1000、390×844、320×800 三种窗口下检查全部三个知识点：按钮均单行、节点行无横向溢出，逐个点击后选择对应的教学节点。完整截图已逐张查看。

- [桌面完整画面](node-actions-desktop.png)
- [390px 完整画面](node-actions-mobile.png)
- [320px 完整画面](node-actions-narrow.png)
- [可复现脚本](verify-node-actions.cjs)、[检查结果](evidence.json)、[构建与文件摘要](manifest.json)

共 0 次业务写入、0 次外部请求、0 次真实模型调用、0 个页面 JavaScript 错误。TypeScript 与 Vite 构建通过，主产物为 `index-DZRTh_nn.js`。此次纯样式改动未重复运行完整 Web 单元测试。原构建日志仅保存在忽略目录 `.cache/node-action-layout-20261130/build.log`，摘要见 manifest；没有将日志或私有凭据复制到文档。

本组不能证明生产刷新网络已恢复。下一次部署后的单次只读刷新会单独记录路由与 HTTP 状态。
