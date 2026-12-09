# Android 星球创建任务

2026-12-09。4.11.0-generation-rc1 / code49。

提交新生成任务改为先接受 creation；账号的创建中与失败任务由服务器列表恢复，MainActivity 保持的 PlanetViewModel 独立轮询，不依赖星球页面生命周期。星图/学习主页与星球列表显示不可进入的创建中卡，成功后刷新真实星球和课程。账号失败原卡重试复用原输入；临时个人模型密钥不保存，仍需有效连接。游客任务令牌仅当前会话，页面切换可继续，结束游客会话或进程退出不承诺恢复。

原 generate/awaitJob 保留用于已有再生成流程，取消界面等待不取消服务端创建任务。请求未确认返回时保留请求编号用于重试。

验证：216项单元测试全部通过，assembleDebug成功。新增验证接受任务后新API实例恢复列表、状态标签；原进度测试改为新任务接受立即返回占位，取消等待后占位仍在。原失败报告测试改为creation接口拒绝路径。未做真机UI或真实模型调用。

APK `apps/android/app/build/keling-proof/keling-4.11.0-generation-rc1.apk`，89,083,650字节，SHA256 `8794c359b9edfbe10bc4d922b762849f3607844cc4ae27dae39ea111582e674a`。构建日志`.cache/generation-android-verified.log`。
