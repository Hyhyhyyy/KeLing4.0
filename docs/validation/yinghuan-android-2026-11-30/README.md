# Android 瀛寰更新：模拟器核对

最终 APK 原位升级安装，未重置 AVD 或账号数据。专用 Android 模拟器 emulator-5584，无窗口运行；确认 versionCode 42 / 4.7.0-yinghuan-rc1。未登录账号，未调用模型，未创建课程或修改资料。

登录页截图和桌面启动图标截图见 screenshots/android。游客模式通过 UI XML 核对星槎、星图、舱居、行迹导航；舱居页面正常进入；关于页显示完整三者关系和原典说明。02-guest.xml、03-cabin.xml、04-about.xml、05-launcher.xml 分别保留观察证据。

游客界面现有 FullGuestScreen 启用 FLAG_SECURE，因此系统截屏无法生成图片；未移除或绕过保护，零字节失败截图已清除。游客界面只有结构文字核对，不能声称已完成截图视觉验收。桌面与登录页可正常截图。没有真实手机验证。

asset-check.json 证明 APK 内 title_logo.webp 与 app_icon.png 和共享 canonical 文件 SHA-256 一致。

## 最终补漏版本复核

本目录截图与 XML 已针对最终冻结 APK 重新采集。APK 为 apps/android/app/build/yinghuan-proof/yinghuan-4.7.0-rc1.apk，87,363,514 字节，SHA-256：b55a6be2bb31123ee95db1d8dfed8237786e37f03f08c3b97a6e9fda6717b61e。再次原位安装成功；舱居计数现为探索成就，航记列表及空态见 06-notes.xml，首次故事欢迎来到瀛寰见 07-story.xml。关于页关系及来源再次确认。未生成学习内容或保存用户资料。
