# 教学附件读取适配

新增 canonical 文件：

- `server/modules/gateway/native-teachback-files.service.ts` 与专项测试。
- `server/capabilities/keling-teachback-document.json`、`keling-teachback-image.json`。
- `gateway.module.ts` 注册 `NativeTeachbackFilesService`。
- `vendor/keling-server.d.cts` 声明 `registerTeachbackFileParser` 和 `publicTeachbackAttachmentError`；vendor 打包必须包含对应服务器导出。

模板 `package.json.actionPlugins` 通过官方 CLI 增加 `@official-plugins/ai-doc-parser: 1.0.16`、`@official-plugins/ai-image-to-json: 1.0.18`，保留其余插件。正常 `fullstack-cli action-plugin init` 和官方构建流程仍必须执行；仅复制服务代码不等于实例已初始化。

本地读取的真实接口：文档调用 `parseDocToMarkdown({fileUrl:[signedUrl]})`，1.0.16 实际返回 `{content:string}`；图像调用 `imageToJson({images:[signedUrl]})`，返回能力实例定义的 `readable/visibleText/diagramDescription/uncertainties`。SDK 默认模型 ID、温度和输出预算按安装 manifest 配置，没有换用低质量模型或把图生图作为识图。

应用先验证文件真实格式，再暂存于默认非 static 桶并用官方 FileService 签名。传入模型的不是公开图片展示 URL，也不是任意用户 URL。临时对象只清理这次上传得到且校验一致的专用路径。原始上传文件继续保存在归属明确的私有附件记录中。

单元测试与类型检查只证明合同接线和安全边界。上线后的真实文件验证由主线程串行安排，不由构建或启动自动调用模型。

## 文字 PDF 的独立运行依赖

`scripts/prepare-miaoda.cjs` 同时生成 `vendor/pdfWorker.js` 和 `vendor/pdf-runtime/`（固定安装的 unpdf 1.4.0，含其动态导入的 pdfjs.mjs、许可证和包元数据）。官方依赖裁剪只追踪主程序，不能据开发目录里能解析 PDF 就省略这份 worker 运行包。

模板 `.gitignore` 的通用 `dist/` 会忽略运行包内部的 `pdf-runtime/dist`，必须明确保留 `!vendor/pdf-runtime/dist/` 与 `!vendor/pdf-runtime/dist/**`。发布前不仅核对本地构建文件，还要核对 Git 提交中 102 个运行包文件的完整 SHA-256；云端从提交重新构建，未进入 Git 的本地文件不会发布。

`apps/server/tests/pdfPackaging.test.cjs` 在没有开发 node_modules 的临时目录执行实际 worker，覆盖正常文字、空文字、损坏文件与缺依赖。`MODULE_NOT_FOUND`/`ERR_MODULE_NOT_FOUND` 返回固定 NOT_CONFIGURED，其他异常不暴露堆栈或原始文件内容。
