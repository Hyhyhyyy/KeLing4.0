# 题面材料与教学附件：Web 交互验证

本组使用实际 Web 组件和隔离的合成 API 响应，面向 4.6 候选功能。没有调用真实模型、上传生产文件或修改生产数据；文件解析、OCR 与模型引用的实际质量仍由独立服务端及生产验证说明。页面顶部的“游客试用”为合成账号展示信息，不能用来证明真实游客登录状态。

题面材料从当前题目的研究来源生成外链，显示指定摘录；图示只用已校验的坐标与主题配色绘制原生 SVG，提供文字说明和手机放大查看。预览与练习都可显示材料，原作答判定和记录未改。问星芽仅接收题面内容与图示数据，不加入答案或评分字段；较长图示拆成符合接口上限的来源片段。

教学每次讲述可添加文件，先上传并查看解析结果，再显式选择片段。可选类型以服务返回的实际能力为准；合成响应包含 TXT、Markdown、文字 PDF、DOCX、PNG、JPEG，不代表本组真实解析了六种格式。每次最多选三份、合计 6000 字元。讲述与附件分开提交，档案保存本次选段、文件名和页码，附件引用不会显示成学生自己的讲述。

验证了文件解析失败保留原文件与讲述、教学失败保留选择、成功后清空本次选择、取消解析保留文件，以及停止等待后读取同一附件。等待期间往返探索练习，未提交答案保持不变。上传响应不确定时复用请求 ID，明确解析失败或取消后重新上传使用新请求 ID；教学重试保留材料并使用新请求 ID。

本地解析等待上限为 150 秒，超时文案只说明本次等待结束，不断言服务器已经停止。取消与解析完成发生竞争时，界面采用服务器返回的实际状态。

## 画面

- [题面材料：桌面](question-materials-desktop.png)、[390px](question-materials-mobile.png)、[放大图示](question-diagram-zoom-mobile.png)
- [解析失败保留文件](attachment-parse-failure-mobile.png)、[完整长页](attachment-parse-failure-mobile-full.png)
- [选择片段：桌面](attachment-selection-desktop.png)、[390px](attachment-selection-mobile.png)
- [教学失败保留选择](teaching-failure-retains-material-mobile.png)、[完整长页](teaching-failure-retains-material-mobile-full.png)
- [档案引用：桌面](attachment-archive-desktop.png)、[390px](attachment-archive-mobile.png)、[完整长页](attachment-archive-mobile-full.png)
- [取消解析后保留文件](attachment-cancel-mobile.png)

完整截图均未经裁剪，并已逐张检查。图示放大时仅图示内部横向滚动，页面本身无横向溢出。

## 检查与复现

[脚本](verify.cjs)默认访问本地 `http://127.0.0.1:5188`，可由 `KELING_WEB_BASE` 覆盖。它拦截全部 API 为合成响应，并阻止外部请求；不能作为生产验收脚本使用。

[交互结果](evidence.json)：13 幅截图，0 个页面 JavaScript 错误，0 个外部请求，0 个未预期写入。主流程测试 108/108、更新与 PWA 测试 8/8，合计 116/116；新增材料渲染、传输、授权和失败路径回归。TypeScript/Vite 构建通过，ESLint 0 错误、26 条既有警告。最后的上传恢复窄修另运行教学 12 条专项及相关文件 lint。

源码、截图和构建摘要见 [manifest](manifest.json)。日志只保留在忽略目录 `.cache/teaching-materials-web-20261130/`，没有复制 `.log`、私有账号或令牌。
