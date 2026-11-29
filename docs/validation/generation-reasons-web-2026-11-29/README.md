# 生成失败细分原因 · Web 验证

本目录使用本地实际 Web 页面和隔离合成接口，未调用真实模型，也不是线上故障或生成效果证明。全部截图保留完整视口。

Web 使用共享 `readGenerationFailure`、`generationFailureText` 和 `readGenerationWarnings`。服务端返回的 `failure.reasons` 经过按错误码限定的枚举校验、去重和最多三项限制，再由本地固定中文解释。HTTP 错误、后台任务失败、预览调整和图片警告都保留合法细因；未知项、无关错误码的细因以及原始异常文本不会展示。

本次仅修正旧错误码兼容分支的优先级和字段保留，并使 500 px 以下的星球预览图文上下排列，避免详细图片警告被挤成窄列。首页、生成请求、练习判定和保存格式未改。图片警告仍在草稿外层，不进入签名内容或确认请求。

验证结果：星球专项 38/38、Web 全量 127/127、TypeScript 与 Web 构建通过；修改的服务文件定向 ESLint 通过，diff 检查通过。两个合成失败均保留主题与目标、结束加载；图片警告保留确认入口。四张截图已逐张检查，390 px 没有横向溢出。验证浏览器已关闭。

- [具体内容核对原因 · 桌面](review-reasons-desktop.png)
- [具体内容核对原因 · 390 px](review-reasons-mobile.png)
- [后台轮询的审核引用与覆盖原因](poll-reasons-mobile.png)
- [形象依据与映射警告](visual-warning-mobile.png)
- [安全断言与接口次数](evidence.json) · [复现脚本](verify-reasons.cjs) · [文件与构建摘要](manifest.json)

在仓库根目录运行 `npm run build:shared`，启动 Web 开发服务后运行脚本；默认地址 `http://127.0.0.1:5188`，可用 `KELING_WEB_BASE` 指定。脚本需要 Playwright，并拦截所有 API、阻止外部请求。测试及构建原始日志保留在 `.cache/generation-reasons-web-20261129/web-tests.log` 与 `build.log`，本目录只记录摘要和 SHA256，不跟踪临时日志。
