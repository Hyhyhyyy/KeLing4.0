# Android 节点教学生产回看与收尾

验收跨越北京时间 2026-11-29 深夜至 11-30 凌晨。使用最终原生 Android APK 4.5.1-learning-rc2 / code 37，SHA256 `3f0777a4ce75855a8a7b4f0276487ea891191dd88bb3aadcd63048f7d7737b37`。本次线上依据为主线程确认的源码 `aeafc`、妙搭 release `7713618343131220987`；后续服务端修复不自动算入这次手机验收。

全程正常手机 UI 打开课程、图谱和已有教学档案。没有生成星球、发教学消息、提交答案、修改计时、编辑或保存图谱；没有移除任何安全窗口标志。补充 API 核对仅 GET，完整响应留在忽略的私有缓存；公开目录只保存去除账号信息的结果摘要与完整页面截图。

## 当前课程与时长

专用课程“学习记录验证 · 二分查找”（`3f2c3552-bfc0-45d7-aea6-0169be8e1d50`）在手机显示 **已学 3 分 28 秒、已点亮 1/3**。API 返回 `totalStudyMs=208471`、`totalStudyMinutes=3`、比例 `1/3`，当前没有活动计时会话。与先前 code 36 的跨端运行、暂停和停止记录衔接，不重复累计。

[课程完整画面](learning-android-production-2026-11-30/production37-course-one-of-three.png)与[当前图谱完整画面](learning-android-production-2026-11-30/production37-graph-one-of-three.png)显示相同计数。X6 当前画布为 3 个实际节点、0 条关系，首节点“二分查找的搜索不变量”已点亮，“有序性与适用条件”“循环终止与空区间”仍待教星芽。未保存初始自动排布，不修改课程内容。

## 两份真实教学结果

正向档案 `tb_73b6e789075fac57a8f7f7f27b36085491a84a60`：version 9、review / READY，4 条历史输入记录，包含先前失败后重试的记录。手机通过实际首节点入口进入，看到学生关于闭区间、排除中点及不变量的讲解、星芽复述与具体数组迁移例子。最终显示“本节点讲解通过核对”，概念、原因、新情境三项均有讲解依据。有效节点证据的 reviewedAt 为 `2026-11-29T15:44:51.329Z`，即北京时间 23:44:51.329；对应同一档案和最终有效 turn。

[正向回看](learning-android-production-2026-11-30/production37-positive-review.png)、[回看中的补讲栏](learning-android-production-2026-11-30/production37-positive-caveat.png)、[节点核对结果](learning-android-production-2026-11-30/production37-positive-assessment.png)、[迁移依据](learning-android-production-2026-11-30/production37-positive-transfer-criterion.png)。界面也保留了模型对重复元素进一步讨论的建议；不能把当前节点通过写成全部二分查找内容均已掌握。

反向档案 `tb_5465382b5b2113a2a275e543efd47f6a78f282fc`：version 7、review / READY，3 条输入记录。手机从“有序性与适用条件”节点进入，看到学生承认不会说明可靠排除理由、不会处理无序数据的原讲解。最终显示“本节点证据不足”，概念、原因、新情境三项均“仍需补充”，没有因完成三轮对话而点亮节点。

[反向回看](learning-android-production-2026-11-30/production37-negative-review.png)、[证据不足结果](learning-android-production-2026-11-30/production37-negative-assessment.png)、[仍需补充的原因与迁移](learning-android-production-2026-11-30/production37-negative-criteria.png)。手机原文、回看和图谱状态一致。此次是一个具体正例和一个具体反例的验收，不代表所有主题的模型判断已全面验证。

## 跨端核对与证据边界

两份 session 以递归排序对象键、保留数组顺序、JSON.stringify 后 SHA256 的同一规则计算：正向 `0ce2aef6cbf468342e5fb0785b9d7580fdc07b0c6b5ed783dc0dafa6973ef42a`；反向 `2c3dec942fe1acc115706196b6daaaae6eed4ba824ba89d54623463af70e6bf3`。Web 独立只读验收人员确认此前取得的两个哈希、version 9/7、1/3、208471ms 及无活动 timer 全部一致，证据见 `docs/validation/node-teaching-web-production-2026-11-29`。没有要求 Web 重跑模型。

补充 GET 脚本首次缺少托管平台所需的 CSRF 请求头，收到 403；按 APP 已有请求头方式重读后成功。没有绕过鉴权，没有把该脚本错误当作产品故障。手机 UI 一直正常读取。

9 张截图均为完整 720×1560 画面并逐张目视检查：主题字体和布局保留，长回看可滚动，无横向文字截断。截图状态栏来自模拟器自身时钟；验收时间以主机 UTC 与服务器字段为准，不根据状态栏推算模型耗时。

## 结束状态

本次手机模型调用 0 次、教学及题目提交 0 次、计时修改 0 次、图谱修改 0 次。没有新构建或更改 APK。归档后验证自建 AVD 身份为 `keling_journey_20261127`，仅向 `emulator-5584` 发送关闭命令，最终于 `2026-11-29T16:12:44.5413150Z` 确认设备已消失；未关闭其他模拟器。此前记录中的“暂留等待验证”是历史阶段状态，本轮已完成并关闭。
