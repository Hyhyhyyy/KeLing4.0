# 教星芽 Web 真实首轮 · 2026-11-29

公开版本 `4.4.0-teachback-rc1` 已通过健康接口及页面版本双门禁；发布 `7713469386778381247`。本次使用专用测试账号，在已有奶龙星球提交 **1 次真实首轮讲解**，没有生成新星球、提交原练习、重绘或调用普通聊天。

## 观察结果

- 服务接受讲解，返回 `202 / RUNNING`；轮询得到 `READY / clarify / SUCCEEDED`，教学记录版本从 1 推进到 3。
- 学生解释了原作与网络二创的区别、核对出处和场景、找不到出处时保留不确定性。星芽复述后只追问一个边界：形象和台词很像原作的梗图，具体应凭什么判断其出处。
- 引用直接来自本次学生原文，逐字检查通过；没有虚构外部引用，没有自动得分或“已经掌握”的判断。本轮模型回答见 [实际请求与响应摘录](evidence.json)、[内容审读](content-review.json)。
- 教学等待中切回原填空题 `q3`，未提交文字保留；返回教学并等回应后再次切回，文字仍在。
- 完整 `PlanetRecord` 前后 canonical JSON SHA-256 均为 `2c7d171c8000d1d4561282caf10729ce0c60740350d6929f06082ae0e477ef9e`，原题、图谱、形象及练习记录未变。
- 390 px 无横向溢出，浏览器未报告页面异常；浏览器已关闭。

教学记录：`tb_e72d6d1022e7d2d8d4213483a24e2c72323a08c4`，星球 `3c11a247-6ceb-4fb3-a19b-e87b2d373c80`，区域 `r1`。已交给 Android 继续同一记录的补讲与迁移步骤。Android 已在同一记录完成补讲和迁移，Web 随后重新登录只读核验；下节区分首轮验证与最终回读。

## 完整画面

- [提交前的讲述](explain-before-submit-desktop.png)
- [桌面等待状态](pending-desktop.png)
- [等待时回到原题，临时文字仍在](pending-practice-input-desktop.png)
- [手机等待状态](pending-mobile.png)
- [桌面复述、追问和补讲输入](clarify-desktop.png)
- [手机完整页面](clarify-mobile.png)

画面为原始完整视口或完整页面截图，没有裁剪拼接。手机完整页面截图保留固定导航在截图时的位置。

## 验证边界与复现

这是一条真实示例，不是对任意主题回答质量的保证。`usedNotes=false` 只记录本轮未点击讲义辅助，不能据此认证独立掌握。服务器记录该次 turn 为 5.706 秒；客户端 `elapsedMs=19387` 包含网络、界面切换和截图，二者不当作同一性能指标。

最初健康检查请求漏了妙搭 CSRF 请求头而得到 403，发生在登录与模型提交前，模型调用为 0；已单独保留 [setup 日志](setup-csrf-failure/evidence.json)。脚本改为先正常打开页面、携带实际 cookie 对应 header 后再校验版本，没有放宽门禁。

[验证脚本](verify-one-explain.cjs) 具有显式授权环境变量及提交标记，不可直接重复运行；若需要补画面，应只读已有教学记录。完整星球和教学响应保存在私有缓存，没有将账号、密码或 token 归档。本目录文件校验见 [SHA-256 清单](manifest.json)。


## Android 接续后的 Web 独立回读

Android 在同一教学记录继续提交补讲和迁移，各一次。Web 随后关闭旧浏览器、重新登录并打开教学回看，读到 `version=7 / review / READY`，三次 turn 均为 `SUCCEEDED`；资料查看记录依次是 `[false, true, false]`。这次 Web 回读没有教学写入、练习提交或模型调用。

- 完整教学记录 canonical SHA-256：`f8dbb615153824694891fd45cc470c0faeabc264b47bdb6c392978842f594616`，与 Android 返回一致。
- 完整星球记录 canonical SHA-256 仍是 `2c7d171c8000d1d4561282caf10729ce0c60740350d6929f06082ae0e477ef9e`。
- 页面回看包含“这次讲清的部分”“仍需补讲的地方”“换个情境后的解释”，可继续复教，没有以三次提交认定掌握。
- 逐字检查学生引用均存在于对应 turn；回看的下一步是 AI 给出的练习建议，不是特定官方素材库存在或可访问的证明。
- 390 px 没有横向溢出，无页面异常，验证浏览器已关闭。

[最终只读结果](review-readback-evidence.json) · [只读复现脚本](verify-review-readback.cjs)

完整画面：[桌面回看视口](review-cross-device-desktop.png)、[桌面完整教学页](review-cross-device-full-desktop.png)、[手机回看视口](review-cross-device-mobile.png)、[手机完整教学页](review-cross-device-full-mobile.png)。所有画面均为实际页面截图，没有裁剪拼接。
