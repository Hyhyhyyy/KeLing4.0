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
