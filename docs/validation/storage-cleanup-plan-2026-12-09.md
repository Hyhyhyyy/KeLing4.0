# 课灵文件存储清理计划

2026-12-09。已获用户授权并完成30个旧APK云端副本删除；逐项返回ok，文件列表与配额回读确认剩余20文件、112,696,351字节（20.99%）。本地备份全部保留，待4.10新版上线可用后才按用户条件授权删除。

应用：`app_17h4dw5jwdg`。容量上限512 MiB，当前用量2,658,212,912字节。拟删除30个已被替代的旧APK云端副本，共2,545,516,561字节；预计剩余112,696,351字节（107.48 MiB）。当前线上APK `/1883429379606571.apk`、19个图片/字体等非APK文件全部保留。

当前主仓库与模板下载控制器引用的是保留的code47包；候选路径未见当前主仓库Web、server、部署运行代码引用。历史版本下载地址会失效，旧版本需使用本地归档；不改写历史文档。

备份目录：`C:/Users/lenovo/Documents/ChatGPT/课灵/archives/miaoda-apk-20261209`。最终manifest记录每份原路径、原名、大小、本地SHA256。备份下载完成和逐项校验后才可申请执行删除。

平台通知与上传错误均说明超额清理后次日恢复写入；清理成功不等于即刻恢复。禁止把尚未上传的新code48包替换成线上下载元数据。

| 原名称 | 云端路径 | 字节 |
| --- | --- | --- |
| keling-4.9.0-keling-rc1.apk | /1883427190161434.apk | 89206619 |
| yinghuan-4.8.1-learning-story-rc1.apk | /1883335218276395.apk | 89392854 |
| yinghuan-4.8.0-arcade-rc1.apk | /1883301647305764.apk | 89604029 |
| yinghuan-4.7.2-story-rc1.apk | /1883297997033544.apk | 88581469 |
| yinghuan-4.7.2-story-rc1.apk | /1883297390762160.apk | 87394323 |
| yinghuan-4.7.1-story-rc1.apk | /1883295521592408.apk | 87012814 |
| yinghuan-4.7.1-story-rc1.apk | /1883294788808776.apk | 86690133 |
| yinghuan-4.7.0-rc1.apk | /1883291825474567.apk | 87363514 |
| yinghuan-4.7.0-rc1.apk | /1883291098027159.apk | 86658235 |
| keling-4.6.3-visual-rc1.apk | /1883250358253587.apk | 85589731 |
| keling-4.6.2-recovery-rc1.apk | /1883245547398288.apk | 86289814 |
| keling-4.6.1-media-rc2.apk | /1883216548666403.apk | 85536483 |
| keling-4.6.0-media-rc1.apk | /1883214076879936.apk | 85536483 |
| keling-4.5.1-learning-rc2.apk | /1883206678566003.apk | 86064545 |
| keling-4.5.1-learning-rc2.apk | /1883205330478167.apk | 85429991 |
| keling-4.5.0-learning-rc1.apk | /1883202994464808.apk | 86325027 |
| keling-4.4.0-teachback-rc1.apk | /1883169949397031.apk | 86081299 |
| keling-4.4.0-teachback-rc1.apk | /1883166835302569.apk | 85457910 |
| keling-4.3.2-progress-rc1.apk | /1883111334116376.apk | 85236835 |
| keling-4.3.1-research-rc2.apk | /1883094348066903.apk | 85758314 |
| keling-4.3.1-research-rc2.apk | /1883091415819399.apk | 85717175 |
| keling-4.3.0-research-rc1.apk | /1883082580628636.apk | 85166975 |
| keling-4.2.0-journey-rc1.apk | /1883007034146820.apk | 85638827 |
| KeLing-ICT-4.1.2-ai-rc3-debug.apk | /1882982391923819.apk | 77490365 |
| KeLing-ICT-4.1.1-graph-rc2-debug.apk | /1882980283768928.apk | 78331402 |
| KeLing-ICT-4.1.0-planet-rc1-debug.apk | /1882973904512106.apk | 77653430 |
| KeLing-ICT-4.1.0-planet-rc1-debug.apk | /1882973247931641.apk | 77183846 |
| KeLing-ICT-4.0.6-defense-rc7-debug.apk | /1882921847399499.apk | 75419281 |
| KeLing-ICT-4.0.5-defense-rc6-debug.apk | /1882912753614059.apk | 75027748 |
| KeLing-ICT-4.0.4-direct-cloud-debug.apk | /1880566431897687.apk | 92677090 |

清理后仅重试一次上传，仍返回400000006并说明次日恢复写入。记录时间2026-12-09，不能把容量达标称作写入已恢复。平台日志ID：20261209163859A05CE0AE5B17B2C32B13。
