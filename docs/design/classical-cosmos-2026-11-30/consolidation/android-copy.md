# 太微游 Android 文案全表（设计稿）

2026-11-30。工作品牌为“太微游”，不表示已完成商标独占核验。伙伴采用“重明”，鸟形与嫩芽保留。本文件只提出完整文字方案，不修改 Kotlin、资源、包 ID、签名或用户内容。

## 当前入口与覆盖口径

主入口为 `MainActivity → MainAppContent`。七导航明确采用：**远游 / 星图 / 栖居 / 行迹 / 账号 / 设置 / 总览**；原“我的”改为“行迹”，原“资料”导航改为“账号”。Android 远游入口与 Web 首页“归港”按端区分。课程集合称“星图”，节点关系图称“知识星图”，笔记称“航记”，任务仍称“任务”，学习计时器称“航程记录仪”。

当前主流程：认证与游客；PlanetScreen 主题探索、生成、学习、练习和教重明；CloudGraphScreen 知识星图；学习资料；AI 伙伴与探索计划；课程、任务、航记、账号与统计；JourneyScreen 栖居、形象与成就；设置与更新。二叉树示例及旧本地空间仍有入口。

路由 `home/star_map/planet` 共用 PlanetScreen；`base/profile/achievements` 进入 JourneyScreen；`greenhouse/tasks/notes/account_profile/dashboard/cloud_workspace/report` 进入 CloudWorkspaceScreen。`offline_home/offline_greenhouse/offline_tasks/offline_notes/offline_profile` 为旧本地空间，另保留课程详情、旧关系图、任务详情、temple/nebula/schedule_edit 分支。未证明当前调用的旧函数单列候选，不用其数量宣称当前功能数量。

## 全表使用方式

表中“原文”保持源码字符串内部的原始转义与 `${…}` 模板，建议文本也保持变量结构。它是可审阅的文案稿，不是直接批量替换脚本。同一原文在不同语境可有不同建议，例如导航“资料”应为“账号”，普通课程“资料”应保留。相同内容合并所有源定位。

“保留”表示清楚准确的现有文字本就适用，无需为了古风而改写。错误、删除、登录、权限、保存、计时状态及数字约束优先使用白话。所有古典风格旁白都是现代原创，不加引号伪装为典籍原句。

`JourneyScreen` 使用“家园/形象/成就”显示文字兼作内部状态比较值。实施时应分离状态 ID 与显示名，不能只替换一处造成分支失效。其它路由、枚举、存储键、账号 ID、API 字段和资产标识同样保留。

## 需要联合覆盖的动态与外部来源

- `packages/shared/src/journey-catalog.json`：头像、框、称号、家具、成就名称与描述。Android 直接打包该源；不能只改本表里的页面标题。
- `packages/shared/src/expedition/chapter.json`：二叉树示例故事、任务、奖励。保留题目逻辑和历史 ID。
- `packages/graph-editor/src`：手机 WebView 内的图谱工具栏、空态、错误与无障碍标签，随共享网页编辑器同步。
- 服务端的生成故事、练习反馈、模型运行阶段、版本说明、附件能力与 API 错误：更新未来生成/系统呈现规则；已保存的用户记录和模型历史不批量替换。
- 真实数据名字（课程、主题、任务、航记标题、附件名、用户名）、数字和时间保留。占位样例不应反向改写用户资料。
- 英文模型名、URL、Key、token、日期格式、HTML/JavaScript 桥协议、纯符号按钮与系统文件选择器文案不做中文替换；对应控件的无障碍意义仍需双端验证。
- 当前 Manifest 只有网络类权限，未见实际通知通道；不能为设定虚构通知已上线。系统错误保留事实和恢复办法，不只显示“航路迷失”等隐喻。
- 字标图片可能含烘焙旧文字，资源来自共享 `assets/stellar`。本轮未 OCR 或重绘全部图片；后续需对字标与发布页截图单独检查，不能把替代文本改完说成图像品牌已改完。
- `app_name` 显示名可以改；`applicationId=com.keling.app`、namespace、签名、版本单调性、`keling_account_*` 存储、服务地址绑定、下载/更新协议必须保留。

## 完整性边界与实施提醒

本表覆盖所列 Android 文件中的中文静态字面量，并定点补查英文可见控件；它不是逐屏运行截图清单。“静态显示文案”也含由数据层向界面提供的默认值。跨组件仅凭静态调用无法确认是否出现的条目已单列候选；未做实机验证。旧 `ai/` 规则引擎目前主要属于历史 AI 页面，当前入口仅清会话，不将其大量识别关键词伪列为已上线文案；若重新开放该页，须另核对该目录。

“知识资料（待开放）”“协作空间（待开放）”只用于现有占位页，不能删掉未开放说明。旧本地页面中星球、任务和课程的名称调整以真实对象为准；例如 pendingTasks 是任务数量，所以改成“还有若干项任务待完成”，不能继续称为待培育星球。保留原数据、枚举与协议名；界面标签替换不得改变内部条件。

## 与总稿对齐及语义复核

四幕标题与正文逐字采用 `master-body.md` 第 5 节。Android 的“显示全文”仍只补全打字动画，“下一页”推进一幕，“开始探索”与“跳过介绍”均执行原 `onClose`，不自动建主题、保存或开始计时。现有鸟形、嫩芽与配色保留，不以文案设计要求新增双睛或羽冠。

第 9.4 节对应 Android 安装显示名为“太微游”，关于页标题为“太微游 · 与重明同行”。迁移说明“太微游原名课灵。本次调整产品名称、世界设定与界面文字，已有数据仍按原账号和保存规则使用。”属于实施后核验通过才能发布的新段落；当前源码没有此段，故不虚构原文定位。Web 标题、分享元信息及简短描述由网页附录承接。下载地址、版本号、版权与平台能力不因品牌改写而杜撰。

语义复核保留普通课程、课程数量、资料、题目与用户变量的真实含义。旧星球统计的“培育星球”改为“课程数量”，不再写成创建动作；自报时长中的“学习笔记”改为“学习备注”，与真正保存到笔记资源的“航记”分开。`Navigation.kt` 的“温室／圣殿”只是内部匹配词，单列并保留，不把它们当新界面文案直接替换。已保存的用户标题、正文、附件名及模型历史均不在替换范围。

### 星图、账号及 URL 宿主复核

- `AND-1082`：宿主是 PlanetScreen 的课程/主题星球列表（182、224–234 行），不是节点关系图；因此建议保留“星图”。关系图单独使用“知识星图”。
- `AND-1554`：宿主是 CloudWorkspaceScreen 的 profile 子标签，展示账号头像、姓名、账号统计及设置入口（246–253 行）；它是当前可达账号工作区，不是七导航总入口，也不宜笼统称纯遗留。故改“账号”；MainActivity 七导航“我的”仍改“行迹”。
- `AND-0776`：仅替换错误提示中的示意域名文字，不修改 PUBLIC_WEB_URL、实际服务地址、已保存用户地址、归一化逻辑或发布下载链接。

## 全量静态对照

本轮扫描 121 个源文件，收录 2411 处中文/补查英文/安装名字符串，合并为 1967 条，其中改写 194 条、保留 1773 条。数量包括明确标注的历史候选和内部匹配词，不能当作已逐屏验证数量。

### 当前主入口与导航

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0602 · 改写 | 课灵 | 太微游 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:235`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:130`（当前主流程页面或状态） |
| AND-0603 · 保留 | 游客探索者 | 游客探索者 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:250`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:49`（接口反馈与内置游客数据） |
| AND-0604 · 保留 | 网络连接失败 | 网络连接失败 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:336` |
| AND-0605 · 保留 | 检查更新失败 | 检查更新失败 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:340` |
| AND-0606 · 保留 | 退出应用 | 退出应用 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:356` |
| AND-0607 · 改写 | 确定要退出课灵吗？ | 确定要退出太微游吗？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:357` |
| AND-0608 · 保留 | 退出 | 退出 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:363` |
| AND-0609 · 保留 | 当前无需更新 | 当前无需更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:426` |
| AND-0610 · 保留 | 版本检查未成功：$error | 版本检查未成功：$error | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:431` |
| AND-0611 · 保留 | 重试检查 | 重试检查 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:432` |
| AND-0612 · 保留 | ${if (forceUpdate) "需要更新" else "发现新版本"} · ${updateInfo!!.versionName} | ${if (forceUpdate) "需要更新" else "发现新版本"} · ${updateInfo!!.versionName} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:437` |
| AND-0613 · 保留 | 请更新后继续使用 | 请更新后继续使用 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:438` |
| AND-0614 · 保留 | 收起更新说明 | 收起更新说明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:439` |
| AND-0615 · 保留 | 查看更新说明 | 查看更新说明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:439` |
| AND-0616 · 保留 | 无法打开下载页面，请在浏览器访问项目发布页。 | 无法打开下载页面，请在浏览器访问项目发布页。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:445` |
| AND-0617 · 保留 | 打开新版下载 | 打开新版下载 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:446` |
| AND-0618 · 保留 | 稍后更新 | 稍后更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:447` |
| AND-0619 · 保留 | 打开设置 | 打开设置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:454` |
| AND-0620 · 保留 | 请下载安装新版 | 请下载安装新版 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:485` |
| AND-0621 · 保留 | 数据读取失败，请重试。 | 数据读取失败，请重试。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:488` |
| AND-0622 · 保留 | 请结合这颗星球的知识内容，帮我梳理学习重点。 | 请结合这颗星球的知识内容，帮我梳理学习重点。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:499` |
| AND-0623 · 改写 | 资料 | 账号 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:657` |
| AND-0624 · 保留 | 设置 | 设置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:658`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:250`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:576`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:43`（当前主流程页面或状态） |
| AND-0625 · 保留 | 总览 | 总览 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:659`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:114`（当前主流程页面或状态） |
| AND-0626 · 改写 | 学习甲板 · 左右滑动切换 | 远游甲板 · 左右滑动切换 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:670` |
| AND-0627 · 保留 | 早安 | 早安 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:726`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:319`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1349`（旧本地空间可达页面） |
| AND-0628 · 保留 | 午安 | 午安 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:727`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:320`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1350`（旧本地空间可达页面） |
| AND-0629 · 保留 | 晚安 | 晚安 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:728`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:321`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1351`（旧本地空间可达页面） |

### 当前主流程页面或状态

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-1492 · 保留 | 连接失败，请重试 | 连接失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:31`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:26` |
| AND-1493 · 保留 | 请输入课程名称 | 请输入课程名称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:60` |
| AND-1494 · 保留 | 请选择课程并填写资料名称和内容 | 请选择课程并填写资料名称和内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:67` |
| AND-1495 · 保留 | 资料已保存 | 资料已保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:70` |
| AND-1496 · 保留 | 请选择课程，填写目标和 10 至 480 分钟的每日时长 | 请选择课程，填写目标和 10 至 480 分钟的每日时长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:74` |
| AND-1497 · 保留 | ${e.message ?: "网络中断"}，请刷新重试。 | ${e.message ?: "网络中断"}，请刷新重试。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:92` |
| AND-1498 · 保留 | 已取消等待，目标已保留 | 已取消等待，目标已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:99` |
| AND-1499 · 保留 | 已停止等待，可刷新查看结果 | 已停止等待，可刷新查看结果 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:100` |
| AND-1500 · 保留 | 任务已添加 | 任务已添加 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:106`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:106` |
| AND-1501 · 保留 | 实际时长须在 0 至 1440 分钟之间 | 实际时长须在 0 至 1440 分钟之间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:110` |
| AND-1502 · 保留 | 完成记录已保存 | 完成记录已保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:114`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:55` |
| AND-1503 · 保留 | 正在规划 | 正在规划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:28` |
| AND-1504 · 保留 | 等待你确认 | 等待你确认 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:29` |
| AND-1505 · 保留 | 已加入云端任务 | 已加入云端任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:30` |
| AND-1506 · 保留 | 未生成计划 | 未生成计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:31` |
| AND-1507 · 保留 | 已取消等待 | 已取消等待 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:32` |
| AND-1508 · 保留 | 智学工作台 | 智学工作台 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:77` |
| AND-1509 · 保留 | 学习规划 | 学习规划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:78`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:83` |
| AND-1510 · 保留 | ${it.provider} 已配置 | ${it.provider} 已配置 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:79` |
| AND-1511 · 保留 | 规划服务未配置 | 规划服务未配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:79` |
| AND-1512 · 保留 | 正在连接服务… | 正在连接服务… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:79` |
| AND-1513 · 保留 | ${course.name} · ${course.knowledgeNodeCount} 个知识点 | ${course.name} · ${course.knowledgeNodeCount} 个知识点 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:91` |
| AND-1514 · 保留 | 请在下方创建课程 | 请在下方创建课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:93` |
| AND-1515 · 保留 | 希望掌握什么 | 希望掌握什么 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:98` |
| AND-1516 · 保留 | 例如：一周内掌握二叉树遍历 | 例如：一周内掌握二叉树遍历 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:98` |
| AND-1517 · 保留 | 目标日期：YYYY-MM-DD | 目标日期：YYYY-MM-DD | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:101` |
| AND-1518 · 保留 | 90 天内 · 北京时间 | 90 天内 · 北京时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:101` |
| AND-1519 · 保留 | 每天可用分钟（10–480） | 每天可用分钟（10–480） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:104` |
| AND-1520 · 保留 | 结合完成记录复盘 | 结合完成记录复盘 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:105` |
| AND-1521 · 保留 | 开始规划 | 开始规划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:106` |
| AND-1522 · 保留 | 收起课程资料 | 收起课程资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:107` |
| AND-1523 · 保留 | 课程与资料 | 课程与资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:107` |
| AND-1524 · 保留 | 新课程名称 | 新课程名称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:111`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:164` |
| AND-1525 · 保留 | 创建课程 | 创建课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:112` |
| AND-1526 · 保留 | 知识点名称 | 知识点名称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:113` |
| AND-1527 · 保留 | 学习资料内容 | 学习资料内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:114` |
| AND-1528 · 保留 | 保存到当前课程 | 保存到当前课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:115` |
| AND-1529 · 保留 | 已添加任务 | 已添加任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:124` |
| AND-1530 · 保留 | 正在规划… | 正在规划… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:128` |
| AND-1531 · 保留 | 等待已停止 | 等待已停止 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:128` |
| AND-1532 · 保留 | 继续等待 | 继续等待 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:130` |
| AND-1533 · 保留 | ${task.date} · ${task.minutes} 分钟 | ${task.date} · ${task.minutes} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:137` |
| AND-1534 · 保留 | 依据： | 依据： | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:140` |
| AND-1535 · 保留 | 执行进度 | 执行进度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:146` |
| AND-1536 · 保留 | 学习任务 | 学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:150` |
| AND-1537 · 保留 | ${statusLabel(task.status)} · 预计 ${task.estimatedMinutes} 分钟 | ${statusLabel(task.status)} · 预计 ${task.estimatedMinutes} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:157` |
| AND-1538 · 保留 | 记录完成 | 记录完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:159` |
| AND-1539 · 保留 | 实际学习 ${task.actualMinutes ?: 0} 分钟 | 实际学习 ${task.actualMinutes ?: 0} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:160` |
| AND-1540 · 保留 | 运行历史 | 运行历史 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:164` |
| AND-1541 · 保留 | ${run.goal}\n${if (guest != null &amp;&amp; run.status == "CONFIRMED") "已添加任务" else statusLabel(run.status)} · ${run.createdAt.take(10)} | ${run.goal}\n${if (guest != null &amp;&amp; run.status == "CONFIRMED") "已添加任务" else statusLabel(run.status)} · ${run.createdAt.take(10)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:166` |
| AND-1542 · 保留 | 完成「${task.title}」 | 完成「${task.title}」 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:172` |
| AND-1543 · 保留 | 实际学习分钟（0–1440） | 实际学习分钟（0–1440） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:173` |
| AND-1544 · 保留 | 保存完成记录 | 保存完成记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:174`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:129` |
| AND-1545 · 保留 | 无法写入文件 | 无法写入文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:80` |
| AND-1546 · 改写 | 笔记已导出 | 航记已导出 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:81` |
| AND-1547 · 保留 | 导出失败，请重试 | 导出失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:83` |
| AND-1548 · 改写 | 导入笔记 | 导入航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:91`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:91` |
| AND-1549 · 保留 | 文件过大，请拆分后导入 | 文件过大，请拆分后导入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:94` |
| AND-1550 · 改写 | 笔记正文需为 1–50000 字符 | 航记正文需为 1–50000 字符 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:98` |
| AND-1551 · 保留 | 请使用 UTF-8 编码的 TXT / MD 文件 | 请使用 UTF-8 编码的 TXT / MD 文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:104` |
| AND-1552 · 保留 | 导入失败，请重试 | 导入失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:104` |
| AND-1553 · 保留 | 同步中 | 同步中 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:111` |
| AND-1554 · 改写 | 我的 | 账号 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:114` |
| AND-1555 · 改写 | 个人资料 | 账号资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:117`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:247`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:50` |
| AND-1556 · 保留 | 学习报告 | 学习报告 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:117`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:138`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:170`（历史页面候选（未证明当前路由调用）） |
| AND-1557 · 保留 | 学习成就 | 学习成就 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:117`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:138`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:51` |
| AND-1558 · 改写 | 学习工作台 | 学习总览 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:117` |
| AND-1559 · 保留 | 学习课程 | 学习课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:122` |
| AND-1560 · 保留 | 确认完成：${task.title} | 确认完成：${task.title} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:127` |
| AND-1561 · 改写 | 学习时长由星舰记录仪保存 | 学习时长由航程记录仪保存，任务完成单独记录。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:128` |
| AND-1562 · 保留 | 请先结束并保存本次学习 | 请先结束并保存本次学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:130` |
| AND-1563 · 保留 | 学习工具箱 | 学习工具箱 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:136` |
| AND-1564 · 改写 | AI 助手 | 重明 · AI 伙伴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:138` |
| AND-1565 · 改写 | 智能编排 | 探索计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:138`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:155`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:178`（历史页面候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:124` |
| AND-1566 · 保留 | 你好，${state.profile?.name ?: "探索者"} | 你好，${state.profile?.name ?: "探索者"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:142` |
| AND-1567 · 保留 | 今日学习 | 今日学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:144` |
| AND-1568 · 改写 | ${state.courses.size} 门课程 · ${state.tasks.count { it.status == "PENDING" &#124;&#124; it.status == "IN_PROGRESS" }} 个待办 · ${state.notes.size} 篇笔记 | ${state.courses.size} 门课程 · ${state.tasks.count { it.status == "PENDING" &#124;&#124; it.status == "IN_PROGRESS" }} 个待办 · ${state.notes.size} 篇航记 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:145` |
| AND-1569 · 保留 | 今日已签到 | 今日已签到 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:146` |
| AND-1570 · 保留 | 记录今日到访 | 记录今日到访 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:146` |
| AND-1571 · 保留 | 签到 | 签到 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:146` |
| AND-1572 · 保留 | 星际导师 | 星际导师 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:150` |
| AND-1573 · 改写 | 星芽 AI 助手 | 重明 · AI 伙伴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:151` |
| AND-1574 · 保留 | 继续一项学习 | 继续一项学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:156` |
| AND-1575 · 保留 | 暂无待办 | 暂无待办 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:157`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:931`（旧本地空间可达页面） |
| AND-1576 · 保留 | 请基于这项任务解释目标，拆解可执行步骤，并提醒我需要先掌握的知识。 | 请基于这项任务解释目标，拆解可执行步骤，并提醒我需要先掌握的知识。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:158`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:196` |
| AND-1577 · 保留 | ${com.keling.app.data.PlanetStyles.name(newPlanet)} · 选择星球 | ${com.keling.app.data.PlanetStyles.name(newPlanet)} · 选择星球 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:167` |
| AND-1578 · 保留 | 创建知识星球 | 创建知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:169` |
| AND-1579 · 保留 | 形象待同步 | 形象待同步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:175` |
| AND-1580 · 保留 | 已学 ${studyDurationLabel(course.totalStudyMs ?: course.totalStudyMinutes * 60000L)} | 已学 ${studyDurationLabel(course.totalStudyMs ?: course.totalStudyMinutes * 60000L)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:179` |
| AND-1581 · 保留 | 历史自述 ${course.historicalStudyMinutes} 分钟 | 历史自述 ${course.historicalStudyMinutes} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:180` |
| AND-1582 · 保留 | 查看学习星球 | 查看学习星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:185` |
| AND-1583 · 保留 | 更换星球形象 | 更换星球形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:186`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:280` |
| AND-1584 · 保留 | 请根据这门课程当前可用的资料梳理核心概念，并用一个问题检查我的理解。 | 请根据这门课程当前可用的资料梳理核心概念，并用一个问题检查我的理解。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:189` |
| AND-1585 · 改写 | 问 AI | 问重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:189`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:242`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:299` |
| AND-1586 · 保留 | 课程资料与计划 | 课程资料与计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:191` |
| AND-1587 · 保留 | 新建任务 | 新建任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:195`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:257` |
| AND-1588 · 保留 | 学习足迹 | 学习足迹 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:201` |
| AND-1589 · 保留 | 当前任务已完成 ${completedTasks.size} / ${state.tasks.size} | 当前任务已完成 ${completedTasks.size} / ${state.tasks.size} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:203` |
| AND-1590 · 保留 | 当前任务学习 ${completedTasks.sumOf { it.actualMinutes ?: 0 }} 分钟 | 当前任务学习 ${completedTasks.sumOf { it.actualMinutes ?: 0 }} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:204` |
| AND-1591 · 保留 | 累计学习 ${studyDurationLabel(state.profile?.totalStudyMs ?: (state.profile?.totalStudyMinutes ?: 0) * 60000L)} | 累计学习 ${studyDurationLabel(state.profile?.totalStudyMs ?: (state.profile?.totalStudyMinutes ?: 0) * 60000L)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:205` |
| AND-1592 · 保留 | 历史自述 ${state.profile?.historicalStudyMinutes} 分钟 | 历史自述 ${state.profile?.historicalStudyMinutes} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:206` |
| AND-1593 · 改写 | ${state.courses.size} 门课程 · ${state.notes.size} 篇笔记 | ${state.courses.size} 门课程 · ${state.notes.size} 篇航记 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:207` |
| AND-1594 · 保留 | 完成一项任务后，在这里回顾。 | 完成一项任务后，在这里回顾。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:210` |
| AND-1595 · 保留 | ${task.actualMinutes ?: 0} 分钟 · ${task.completedAt?.take(10).orEmpty()} | ${task.actualMinutes ?: 0} 分钟 · ${task.completedAt?.take(10).orEmpty()} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:213` |
| AND-1596 · 保留 | 初学者 · 完成任务 | 初学者 · 完成任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:220` |
| AND-1597 · 保留 | 任务达人 · 完成任务 | 任务达人 · 完成任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:221` |
| AND-1598 · 保留 | 任务大师 · 完成任务 | 任务大师 · 完成任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:222` |
| AND-1599 · 改写 | 星际探索者 · 课程 | 星球探索 · 课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:223` |
| AND-1600 · 改写 | 笔记达人 · 笔记 | 航记达人 · 航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:224` |
| AND-1601 · 保留 | 当前学习成果 | 当前学习成果 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:226` |
| AND-1602 · 保留 | ${current.coerceAtMost(target)} / $target · ${if (current &gt;= target) "已达成" else "继续积累"} | ${current.coerceAtMost(target)} / $target · ${if (current &gt;= target) "已达成" else "继续积累"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:229` |
| AND-1603 · 保留 | 查看学习报告 | 查看学习报告 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:232` |
| AND-1604 · 改写 | 全部笔记 | 全部航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:236` |
| AND-1605 · 保留 | 新建 | 新建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:236` |
| AND-1606 · 保留 | 导入 TXT / MD | 导入 TXT / MD | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:237` |
| AND-1607 · 保留 | 搜索标题或正文 | 搜索标题或正文 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:238` |
| AND-1608 · 保留 | 查看 / 编辑 | 查看 / 编辑 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:241` |
| AND-1609 · 保留 | 导出 | 导出 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:241` |
| AND-1610 · 改写 | 请基于这篇已保存的笔记解释核心概念，指出值得核实的地方，并用一个问题检查我的理解。 | 请基于这篇已保存的航记解释核心概念，指出值得核实的地方，并用一个问题检查我的理解。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:242` |
| AND-1611 · 改写 | 暂无笔记 | 还没有航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:244`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:500`（旧本地空间可达页面） |
| AND-1612 · 保留 | 当前头像 | 当前头像 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:248`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:248` |
| AND-1613 · 保留 | Lv.${state.profile?.level ?: 1} · 累计 ${state.profile?.totalStudyMinutes ?: 0} 分钟 | Lv.${state.profile?.level ?: 1} · 累计 ${state.profile?.totalStudyMinutes ?: 0} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:248` |
| AND-1614 · 保留 | 历史能量 ${state.profile?.energy ?: 0} · 结晶 ${state.profile?.crystals ?: 0} | 历史能量 ${state.profile?.energy ?: 0} · 结晶 ${state.profile?.crystals ?: 0} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:248` |
| AND-1615 · 保留 | 更换形象与装扮 | 更换形象与装扮 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:249` |
| AND-1616 · 改写 | 本地空间 | 本地空间（旧版资料） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:253` |
| AND-1617 · 保留 | 任务标题 | 任务标题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:259` |
| AND-1618 · 保留 | 任务内容 | 任务内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:260` |
| AND-1619 · 保留 | 预计分钟（1–1440） | 预计分钟（1–1440） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:261` |
| AND-1620 · 保留 | 删除任务？ | 删除任务？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:276` |
| AND-1621 · 保留 | 选择星球 | 选择星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:280` |
| AND-1622 · 改写 | 新建笔记 | 新建航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:290`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:562`（旧本地空间可达页面） |
| AND-1623 · 改写 | 编辑笔记 | 编辑航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:290`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:562`（旧本地空间可达页面） |
| AND-1624 · 保留 | 标题 | 标题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:291`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:584`（旧本地空间可达页面） |
| AND-1625 · 保留 | 正文 | 正文 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:291` |
| AND-1626 · 改写 | 删除笔记？ | 删除航记？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:293` |
| AND-1627 · 保留 | 从本次试用移除《${note.title}》。 | 从本次试用移除《${note.title}》。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:293` |
| AND-1628 · 保留 | 两端都会移除《${note.title}》。 | 两端都会移除《${note.title}》。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:293` |
| AND-1629 · 保留 | 预计 ${task.estimatedMinutes} 分钟 · ${if (task.status == "COMPLETED") "已完成" else if (task.status == "ABANDONED") "已放弃" else "待完成"} | 预计 ${task.estimatedMinutes} 分钟 · ${if (task.status == "COMPLETED") "已完成" else if (task.status == "ABANDONED") "已放弃" else "待完成"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:297` |
| AND-1630 · 保留 | 确认完成 | 确认完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:298` |
| AND-1631 · 保留 | 星球形象暂未同步，请刷新重试 | 星球形象暂未同步，请刷新重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:38` |
| AND-1632 · 保留 | 已签到 | 已签到 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:47`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:47` |
| AND-1633 · 保留 | 请填写标题和内容 | 请填写标题和内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:50` |
| AND-1634 · 保留 | 任务已创建 | 任务已创建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:56` |
| AND-1635 · 保留 | 请在学习星球中重绘形象 | 请在学习星球中重绘形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:63` |
| AND-1636 · 保留 | 形象已保存 | 形象已保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:65`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/WorkspaceViewModel.kt:65` |
| AND-1637 · 保留 | 连接失败，请刷新共享会话 | 连接失败，请刷新共享会话 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:58` |
| AND-1638 · 保留 | 资料预览不完整，请刷新后重试 | 资料预览不完整，请刷新后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:111` |
| AND-1639 · 保留 | 资料不可访问，请移除或重新选择。 | 资料不可访问，请移除或重新选择。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:117`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:167` |
| AND-1640 · 保留 | 资料加载失败，请重试 | 资料加载失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:117` |
| AND-1641 · 保留 | 已移除资料 | 已移除资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:128` |
| AND-1642 · 保留 | 请重新选择资料 | 请重新选择资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:139` |
| AND-1643 · 保留 | 问题需为 1 至 6000 字符 | 问题需为 1 至 6000 字符 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:143` |
| AND-1644 · 保留 | 请刷新或移除资料 | 请刷新或移除资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:145` |
| AND-1645 · 保留 | 请先配置可用模型 | 请先配置可用模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:149`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:127` |
| AND-1646 · 保留 | 资料已变化，请刷新预览后发送。 | 资料已变化，请刷新预览后发送。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:166` |
| AND-1647 · 保留 | 连接中断，请刷新重试。 | 连接中断，请刷新重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:190` |
| AND-1648 · 改写 | 笔记已保存 | 航记已保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:206`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/AssistantViewModel.kt:206` |
| AND-1649 · 保留 | 模型配置 | 模型配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:50` |
| AND-1650 · 保留 | 关闭并清除 | 关闭并清除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:51` |
| AND-1651 · 保留 | 完成配置 | 完成配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:51` |
| AND-1652 · 保留 | 关闭后清除 Key 与临时问答 | 关闭后清除 Key 与临时问答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:54` |
| AND-1653 · 保留 | 隐藏 | 隐藏 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:55`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:201`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:293`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:337` |
| AND-1654 · 保留 | 显示 | 显示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:55`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:201`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:293`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:337` |
| AND-1655 · 保留 | 选择：${provider.name} | 选择：${provider.name} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:59` |
| AND-1656 · 保留 | 仅向你选定的厂商发送 Key | 仅向你选定的厂商发送 Key | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:63` |
| AND-1657 · 保留 | ${provider.name} 文档 | ${provider.name} 文档 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:66` |
| AND-1658 · 保留 | 选择官方地域 / 服务地址 | 选择官方地域 / 服务地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:67` |
| AND-1659 · 保留 | 官方服务地址（不选则使用默认） | 官方服务地址（不选则使用默认） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:67` |
| AND-1660 · 保留 | 官方服务地址（必填） | 官方服务地址（必填） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:69` |
| AND-1661 · 保留 | 官方服务地址（可选） | 官方服务地址（可选） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:69` |
| AND-1662 · 保留 | 验证并获取模型 | 验证并获取模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:73`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:76` |
| AND-1663 · 保留 | 更新于 ${state.fetchedAt} | 更新于 ${state.fetchedAt} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:74` |
| AND-1664 · 保留 | 选择模型 | 选择模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:77` |
| AND-1665 · 保留 | 能力未报告，需实际验证 | 能力未报告，需实际验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:81` |
| AND-1666 · 保留 | 聊天 | 聊天 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:81` |
| AND-1667 · 保留 | 向量 | 向量 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:81` |
| AND-1668 · 保留 | 模型 ID | 模型 ID | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:86` |
| AND-1669 · 保留 | 附带资料 · ${state.context.size}/3 | 附带资料 · ${state.context.size}/3 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:89` |
| AND-1670 · 保留 | 每条最多 2000 字 | 每条最多 2000 字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:90` |
| AND-1671 · 保留 | 未附带资料。 | 未附带资料。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:91` |
| AND-1672 · 保留 | 展开 | 展开 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:96` |
| AND-1673 · 保留 | 问题 · ${state.message.length}/4000 | 问题 · ${state.message.length}/4000 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:99` |
| AND-1674 · 改写 | 将经课灵转发 Key、问题与资料给所选厂商，可能产生费用。 | 将经太微游转发 Key、问题与资料给所选厂商，可能产生费用。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:100` |
| AND-1675 · 保留 | 取消后厂商仍可能计费。 | 取消后厂商仍可能计费。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:103` |
| AND-1676 · 保留 | 模型回复 · ${answer.model} | 模型回复 · ${answer.model} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:107` |
| AND-1677 · 保留 | 输入 ${answer.usage.inputTokens ?: "未报告"} / 输出 ${answer.usage.outputTokens ?: "未报告"} tokens | 输入 ${answer.usage.inputTokens ?: "未报告"} / 输出 ${answer.usage.outputTokens ?: "未报告"} tokens | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:110` |
| AND-1678 · 保留 | 模型：${answer.model}\n\n${answer.answer} | 模型：${answer.model}\n\n${answer.answer} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:111` |
| AND-1679 · 改写 | 保存笔记 | 保存航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:111`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:119` |
| AND-1680 · 保留 | 复制回复 | 复制回复 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:114` |
| AND-1681 · 保留 | 已复制 | 已复制 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:115` |
| AND-1682 · 保留 | 可能为 Anthropic，待验证 | 可能为 Anthropic，待验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:11` |
| AND-1683 · 保留 | 可能为 OpenAI，待验证 | 可能为 OpenAI，待验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:12` |
| AND-1684 · 保留 | 可能为 Google Gemini，待验证 | 可能为 Google Gemini，待验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:13` |
| AND-1685 · 保留 | 请选择密钥所属厂商 | 请选择密钥所属厂商 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:14`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:15`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:17` |
| AND-1686 · 保留 | 输入 Key 并选择厂商 | 输入 Key 并选择厂商 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:16` |
| AND-1687 · 保留 | 无法读取厂商目录，请检查网络后重试。 | 无法读取厂商目录，请检查网络后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:58` |
| AND-1688 · 保留 | 无法读取模型目录，请核对服务地域或手填模型 ID。 | 无法读取模型目录，请核对服务地域或手填模型 ID。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:63` |
| AND-1689 · 保留 | 服务地址不匹配，请核对厂商及地域。 | 服务地址不匹配，请核对厂商及地域。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:64` |
| AND-1690 · 保留 | 密钥或权限未通过验证，请核对所选厂商与账户授权。 | 密钥或权限未通过验证，请核对所选厂商与账户授权。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:66` |
| AND-1691 · 保留 | 请求未被接受，请核对厂商、官方地址、模型名称及输入限制。 | 请求未被接受，请核对厂商、官方地址、模型名称及输入限制。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:67` |
| AND-1692 · 保留 | 请求受限或额度不足，请稍后重试并检查模型商账户。 | 请求受限或额度不足，请稍后重试并检查模型商账户。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:68` |
| AND-1693 · 保留 | 请求失败，请检查网络与模型配置。 | 请求失败，请检查网络与模型配置。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:69` |
| AND-1694 · 保留 | 发送临时问答 | 发送临时问答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessSession.kt:92` |
| AND-1703 · 保留 | 会话 | 会话 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:67`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:137` |
| AND-1704 · 改写 | 星际 AI 助手 | 重明 · AI 伙伴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:72` |
| AND-1705 · 保留 | ${it.name} · ${if (it.configured) "已配置" else "未配置"} | ${it.name} · ${if (it.configured) "已配置" else "未配置"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:80` |
| AND-1706 · 保留 | 聊天模型 | 聊天模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:81` |
| AND-1707 · 保留 | 当前模型未配置 | 当前模型未配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:82` |
| AND-1708 · 保留 | 学习方式 | 学习方式 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:83` |
| AND-1709 · 保留 | 概念讲解 | 概念讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:83` |
| AND-1710 · 保留 | 薄弱诊断 | 薄弱诊断 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:83` |
| AND-1711 · 保留 | 逐题练习 | 逐题练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:83` |
| AND-1712 · 保留 | 复习回顾 | 复习回顾 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:83` |
| AND-1713 · 保留 | 自由问答 | 自由问答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:83` |
| AND-1714 · 保留 | 收起资料设置 | 收起资料设置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:84` |
| AND-1715 · 保留 | 资料设置 | 资料设置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:84` |
| AND-1716 · 改写 | 允许发送课程与笔记摘录 | 允许发送课程与航记摘录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:86` |
| AND-1717 · 改写 | 检索最近 24 个知识点与 12 篇笔记，最多附带 6 条 | 检索最近 24 个知识点与 12 篇航记，最多附带 6 条 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:88` |
| AND-1718 · 保留 | 语义向量检索（额外用量） | 语义向量检索（额外用量） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:89` |
| AND-1719 · 保留 | 独立向量服务 | 独立向量服务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:91` |
| AND-1720 · 保留 | 向量模型 | 向量模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:92` |
| AND-1721 · 保留 | ${selected.modelId} · ${if (state.contextRef != null) "附带所选资料" else if (selected.includeContext) "允许检索资料" else "聊天与会话历史"} | ${selected.modelId} · ${if (state.contextRef != null) "附带所选资料" else if (selected.includeContext) "允许检索资料" else "聊天与会话历史"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:99` |
| AND-1722 · 保留 | 新对话 | 新对话 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:100` |
| AND-1723 · 保留 | 删除会话 | 删除会话 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:100` |
| AND-1724 · 保留 | 今天想理解什么？ | 今天想理解什么？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:103` |
| AND-1725 · 保留 | 用例子解释二叉树的三种遍历 | 用例子解释二叉树的三种遍历 | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:104` |
| AND-1726 · 保留 | 用例子解释二叉树遍历 | 用例子解释二叉树遍历 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:104` |
| AND-1727 · 保留 | 我 | 我 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:108` |
| AND-1728 · 改写 | 课灵 · ${turn.modelId} | 太微游 · ${turn.modelId} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:110` |
| AND-1729 · 保留 | 正在思考… | 正在思考… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:111` |
| AND-1730 · 保留 | 收起来源与用量 | 收起来源与用量 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:113` |
| AND-1731 · 保留 | 来源与用量 | 来源与用量 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:113` |
| AND-1732 · 保留 | 本轮未附带资料 | 本轮未附带资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:115` |
| AND-1733 · 保留 | 输入 ${turn.usage.inputTokens ?: "未报告"} / 输出 ${turn.usage.outputTokens ?: "未报告"} tokens | 输入 ${turn.usage.inputTokens ?: "未报告"} / 输出 ${turn.usage.outputTokens ?: "未报告"} tokens | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:117` |
| AND-1734 · 保留 | 重新编辑问题 | 重新编辑问题 | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:120` |
| AND-1735 · 保留 | 请刷新或移除资料后发送 | 请刷新或移除资料后发送 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:128` |
| AND-1736 · 保留 | 你的问题 | 你的问题 | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:129` |
| AND-1737 · 保留 | 提交中 | 提交中 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:133` |
| AND-1738 · 保留 | ＋ 新建对话 | ＋ 新建对话 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:138` |
| AND-1739 · 保留 | 删除会话？ | 删除会话？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:140` |
| AND-1740 · 改写 | 删除会话，已保存笔记保留。 | 删除会话，已保存航记保留。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:140` |
| AND-1741 · 改写 | 两端同步删除，已保存笔记保留。 | 两端同步删除，已保存航记保留。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:140` |
| AND-1742 · 保留 | 所选学习资料 | 所选学习资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:149` |
| AND-1743 · 保留 | 发送时附带以下资料 | 发送时附带以下资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:150` |
| AND-1744 · 保留 | 正在读取资料预览… | 正在读取资料预览… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:151` |
| AND-1745 · 保留 | 已选 ${preview.sources.size} 条资料 | 已选 ${preview.sources.size} 条资料 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:154` |
| AND-1746 · 保留 | 查看完整摘录 | 查看完整摘录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:160` |
| AND-1747 · 保留 | 重新加载 | 重新加载 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:162` |
| AND-1748 · 保留 | 刷新预览 | 刷新预览 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:162` |
| AND-1749 · 保留 | 移除资料 | 移除资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:162` |
| AND-1750 · 保留 | 将发送的资料摘录 | 将发送的资料摘录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:165` |
| AND-1751 · 保留 | [资料${index + 1}] ${source.title} | [资料${index + 1}] ${source.title} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:174` |
| AND-1752 · 保留 | 旧会话未记录版本 | 旧会话未记录版本 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:178` |
| AND-1753 · 保留 | 版本：$version | 版本：$version | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:178` |
| AND-1754 · 保留 | 已截取以下内容 | 已截取以下内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:179` |
| AND-1755 · 保留 | 服务连接 | 服务连接 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:24` |
| AND-1756 · 保留 | 请使用可信的服务地址 | 请使用可信的服务地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:27` |
| AND-1757 · 保留 | HTTPS 服务地址 | HTTPS 服务地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:29` |
| AND-1758 · 保留 | 恢复默认地址 | 恢复默认地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:32` |
| AND-1759 · 保留 | 连接正常 | 连接正常 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:41` |
| AND-1760 · 保留 | 正在检测… | 正在检测… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:47` |
| AND-1761 · 保留 | 检测账号服务 | 检测账号服务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:47` |
| AND-1762 · 保留 | 地址已保存，请注册或登录。 | 地址已保存，请注册或登录。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:51` |
| AND-1763 · 保留 | 保存地址 | 保存地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AccountConnectionPanel.kt:53` |
| AND-1764 · 保留 | 连接超时（25秒）。注册可能已完成，请先尝试登录。 | 连接超时（25秒）。注册可能已完成，请先尝试登录。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AuthAttemptRunner.kt:8` |
| AND-1765 · 保留 | 已取消等待；服务可能已收到请求。注册请先尝试登录。 | 已取消等待；服务可能已收到请求。注册请先尝试登录。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AuthAttemptRunner.kt:9` |
| AND-1766 · 保留 | 正在连接…（最多25秒） | 正在连接…（最多25秒） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AuthFeedback.kt:16` |
| AND-1767 · 保留 | 无法读取登录状态，请重新登录；本地学习数据已保留 | 无法读取登录状态，请重新登录；本地学习数据已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AuthViewModel.kt:77` |
| AND-1768 · 改写 | 欢迎返回课灵星际学习站 | 太微游登录页：远游座舱与伙伴重明 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:124` |
| AND-1769 · 保留 | 游客试用 | 游客试用 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:138`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:198` |
| AND-1770 · 改写 | 游客记录退出即清空 | 游客记录仅保留在本次试用中，退出后清空。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:139`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:199` |
| AND-1771 · 改写 | 欢迎回来 | 欢迎归来 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:155` |
| AND-1772 · 保留 | 邮箱 | 邮箱 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:167`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:253` |
| AND-1773 · 保留 | 密码 | 密码 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:192`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:284` |
| AND-1774 · 保留 | 登 录 | 登 录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:254` |
| AND-1775 · 保留 | 还没有账号？ | 还没有账号？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:281` |
| AND-1776 · 保留 | 立即注册 | 立即注册 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/LoginScreen.kt:287` |
| AND-1777 · 保留 | 请输入用户名 | 请输入用户名 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:82` |
| AND-1778 · 保留 | 用户名不能超过80个字符 | 用户名不能超过80个字符 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:85` |
| AND-1779 · 保留 | 请输入邮箱 | 请输入邮箱 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:93` |
| AND-1780 · 保留 | 邮箱格式不正确 | 邮箱格式不正确 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:96` |
| AND-1781 · 保留 | 请确认密码 | 请确认密码 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:115` |
| AND-1782 · 保留 | 两次密码不一致 | 两次密码不一致 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:118` |
| AND-1783 · 改写 | 在课灵开启新的学习航程 | 太微游注册页：准备启程的远游座舱 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:184` |
| AND-1784 · 保留 | 创建账号 | 创建账号 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:190` |
| AND-1785 · 保留 | 用户名 | 用户名 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:222` |
| AND-1786 · 保留 | 确认密码 | 确认密码 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:328` |
| AND-1787 · 保留 | 注 册 | 注 册 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:394` |
| AND-1788 · 保留 | 已有账号？ | 已有账号？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:413` |
| AND-1789 · 保留 | 立即登录 | 立即登录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:419` |
| AND-1877 · 保留 | 启用 AI | 启用 AI | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:44` |
| AND-1878 · 保留 | 输入自己的 API Key | 输入自己的 API Key | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:45` |
| AND-1879 · 保留 | Key 关闭配置页即清除 | Key 关闭配置页即清除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:46` |
| AND-1880 · 保留 | 账户与记录 | 账户与记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:49` |
| AND-1881 · 保留 | 退出试用并清空 | 退出试用并清空 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:52` |
| AND-1882 · 保留 | 退出登录 | 退出登录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:52` |
| AND-1883 · 保留 | 退出将清空游客记录与 Key。 | 退出将清空游客记录与 Key。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:54` |
| AND-1884 · 保留 | 退出当前账号？ | 退出当前账号？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:54` |
| AND-1885 · 保留 | 确认退出 | 确认退出 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:55` |
| AND-1886 · 保留 | 继续使用 | 继续使用 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:56` |
| AND-1887 · 保留 | 帮助与版本 | 帮助与版本 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:59` |
| AND-1888 · 改写 | 课灵 ${BuildConfig.VERSION_NAME} | 太微游 ${BuildConfig.VERSION_NAME} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:60` |
| AND-1889 · 保留 | 发现版本 ${result.latestVersion.versionName}\n${result.latestVersion.updateLog} | 发现版本 ${result.latestVersion.versionName}\n${result.latestVersion.updateLog} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:68` |
| AND-1890 · 保留 | 当前版本无需更新。 | 当前版本无需更新。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:68` |
| AND-1891 · 保留 | 检查未成功：${it.message ?: "网络连接失败"} | 检查未成功：${it.message ?: "网络连接失败"} | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:69` |
| AND-1892 · 保留 | 正在检查版本 | 正在检查版本 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:72` |
| AND-1893 · 保留 | 检查更新 | 检查更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:72` |
| AND-1894 · 保留 | 下载新版 | 下载新版 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:75` |
| AND-1895 · 保留 | 下载地址无效，请访问项目发布页。 | 下载地址无效，请访问项目发布页。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:76` |
| AND-1896 · 保留 | 意见反馈 | 意见反馈 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:79` |
| AND-1897 · 改写 | 关于课灵 | 关于太微游 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:80` |
| AND-1898 · 改写 | 课灵 · AI 学习与知识管理 | 太微游 · 与重明同行 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:82` |
| AND-1899 · 保留 | 访问网页版 | 访问网页版 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:83` |
| AND-1913 · 保留 | 固定示例题：前序、中序、后序遍历有什么区别？ | 固定示例题：前序、中序、后序遍历有什么区别？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:59` |
| AND-1914 · 保留 | 内置示例\n\n用根节点 A、左孩子 B、右孩子 C 的二叉树演示：\n前序先根，依次为 A、B、C；中序根在中间，依次为 B、A、C；后序最后根，依次为 B、C、A。\n\n练习：为 B 添加一个左孩子 D，自己写出三种顺序，再核对定义。 | 内置示例\n\n用根节点 A、左孩子 B、右孩子 C 的二叉树演示：\n前序先根，依次为 A、B、C；中序根在中间，依次为 B、A、C；后序最后根，依次为 B、C、A。\n\n练习：为 B 添加一个左孩子 D，自己写出三种顺序，再核对定义。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:60` |
| AND-1915 · 保留 | 无法读取试用模型配置，请检查网络后刷新。 | 无法读取试用模型配置，请检查网络后刷新。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:68` |
| AND-1916 · 保留 | 当前没有可用的真实模型 | 当前没有可用的真实模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:75` |
| AND-1917 · 保留 | 请先读取试用配置 | 请先读取试用配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:75` |
| AND-1918 · 保留 | 发送失败，问题已保留 | 发送失败，问题已保留 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:87` |
| AND-1919 · 保留 | 数据结构 · 内置示例 | 数据结构 · 内置示例 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:107` |
| AND-1920 · 保留 | 二叉树遍历 | 二叉树遍历 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:108` |
| AND-1921 · 保留 | 前序遍历依次访问根、左子树、右子树；中序遍历访问左子树、根、右子树；后序遍历访问左子树、右子树、根。例：A 为根，B、C 分别为左右孩子。 | 前序遍历依次访问根、左子树、右子树；中序遍历访问左子树、根、右子树；后序遍历访问左子树、右子树、根。例：A 为根，B、C 分别为左右孩子。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:108` |
| AND-1922 · 保留 | 复杂度 | 复杂度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:109` |
| AND-1923 · 保留 | 遍历包含 n 个节点的二叉树时，每个节点被访问一次，时间复杂度为 O(n)。递归额外空间与树高有关；树退化成链时可能达到 O(n)。 | 遍历包含 n 个节点的二叉树时，每个节点被访问一次，时间复杂度为 O(n)。递归额外空间与树高有关；树退化成链时可能达到 O(n)。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:109` |
| AND-1924 · 保留 | 网络基础 · 内置示例 | 网络基础 · 内置示例 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:110` |
| AND-1925 · 保留 | IP 与路由 | IP 与路由 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:111` |
| AND-1926 · 保留 | IP 地址用于网络寻址，路由器根据目的地址及路由表选择转发方向。具体设备配置应查阅设备和课程的正式资料。 | IP 地址用于网络寻址，路由器根据目的地址及路由表选择转发方向。具体设备配置应查阅设备和课程的正式资料。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:111` |
| AND-1927 · 保留 | 学习验证 | 学习验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:112` |
| AND-1928 · 保留 | 先画出两台主机与一台路由器的拓扑，再解释每个端口的网络归属；核对端口配置。 | 先画出两台主机与一台路由器的拓扑，再解释每个端口的网络归属；核对端口配置。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:112` |
| AND-1929 · 保留 | 画一棵二叉树并写遍历顺序 | 画一棵二叉树并写遍历顺序 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:113` |
| AND-1930 · 保留 | 创建 A 为根、B 和 C 为孩子的树，分别写出三种遍历，再用定义核对。 | 创建 A 为根、B 和 C 为孩子的树，分别写出三种遍历，再用定义核对。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:113` |
| AND-1931 · 改写 | 我的第一份试用笔记 | 我的第一份试用航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:114` |
| AND-1932 · 保留 | 内置示例：前序、中序、后序的差异在于访问根节点的时机。 | 内置示例：前序、中序、后序的差异在于访问根节点的时机。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/trial/TrialSession.kt:114` |
| AND-1963 · 保留 | API Key | API Key | 技术设置字段（保留厂商通用名）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:55` |

### 当前主流程与共用状态

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0478 · 保留 | 图谱读取失败，请重试 | 图谱读取失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:42` |
| AND-0479 · 保留 | 返回 | 返回 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:46`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1877`（历史函数候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2726`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3200`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3574`（历史函数候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3887`（历史函数候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Navigation.kt:55`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:162`（历史页面候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:71`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:364`（历史页面候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:66`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:169`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:201`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:43`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:173`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:190`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:163`（历史页面候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:350`（旧本地空间可达页面） |
| AND-0480 · 改写 | 知识图谱 | 知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:47`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2402`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3578`（历史函数候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4032`（历史函数候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:187`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:237`（历史页面候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:44`（旧本地空间可达页面） |
| AND-0481 · 保留 | 新建知识点 | 新建知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:50`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:47`（旧本地空间可达页面） |
| AND-0482 · 保留 | 编辑选中 | 编辑选中 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:51`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:48`（旧本地空间可达页面） |
| AND-0483 · 保留 | 游客节点教学请从已生成的学习星球进入 | 游客节点教学请从已生成的学习星球进入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:63` |
| AND-0484 · 改写 | 返回知识图谱 | 返回知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:66` |
| AND-0485 · 保留 | 正在保存 | 正在保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:70`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:38` |
| AND-0486 · 保留 | 暂无图谱 | 暂无图谱 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:71` |
| AND-0487 · 保留 | 课程新增了知识点，请核对并保存完整布局 | 课程新增了知识点，请核对并保存完整布局 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:78` |
| AND-0488 · 保留 | 图谱已在其他地方修改；本次布局已保留 | 图谱已在其他地方修改；本次布局已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:80` |
| AND-0489 · 保留 | 保存失败，布局已保留，请重试 | 保存失败，布局已保留，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:80`<br>`apps/android/app/src/main/java/com/keling/app/graph/SharedGraphCanvas.kt:110` |
| AND-0490 · 保留 | 知识点保存失败，内容已保留 | 知识点保存失败，内容已保留 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:88` |
| AND-0491 · 保留 | 删除这个知识点？ | 删除这个知识点？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:91` |
| AND-0492 · 保留 | 删除失败，请重试 | 删除失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:93`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:58`（旧本地空间可达页面） |
| AND-0493 · 保留 | 删除 | 删除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:94`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3527`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:102`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:241`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:278`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:293`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:299`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:140`（当前主流程页面或状态） |
| AND-0494 · 保留 | 布局尚未保存 | 布局尚未保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:95`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:59`（旧本地空间可达页面） |
| AND-0495 · 保留 | 放弃本次布局 | 放弃本次布局 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:95`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:59`（旧本地空间可达页面） |
| AND-0496 · 保留 | 继续编辑 | 继续编辑 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:95`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:59`（旧本地空间可达页面） |
| AND-0497 · 保留 | 重新载入最新图谱？ | 重新载入最新图谱？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:96` |
| AND-0498 · 保留 | 本次未保存的移动将被放弃。 | 本次未保存的移动将被放弃。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:96` |
| AND-0499 · 保留 | 重新载入 | 重新载入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:96` |
| AND-0500 · 保留 | 保留本次布局 | 保留本次布局 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:96` |
| AND-0501 · 保留 | 布局节点数量无效 | 布局节点数量无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/GraphModels.kt:18` |
| AND-0502 · 保留 | 布局包含无效节点或坐标 | 布局包含无效节点或坐标 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/GraphModels.kt:19` |
| AND-0503 · 保留 | 前置知识点无效 | 前置知识点无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/GraphModels.kt:24` |
| AND-0504 · 保留 | 前置关系不能形成循环 | 前置关系不能形成循环 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/graph/GraphModels.kt:27` |
| AND-0505 · 保留 | 图谱未能加载 | 图谱未能加载 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/graph/SharedGraphCanvas.kt:106` |
| AND-0506 · 保留 | 装扮已更新，请重新读取 | 装扮已更新，请重新读取 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyModels.kt:24` |
| AND-0507 · 保留 | 请选择已有形象 | 请选择已有形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyModels.kt:25` |
| AND-0508 · 保留 | 完成成就后解锁头像框 | 完成成就后解锁头像框 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyModels.kt:26` |
| AND-0509 · 保留 | 完成成就后解锁称号 | 完成成就后解锁称号 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyModels.kt:27` |
| AND-0510 · 保留 | 每件家具只能陈列一次 | 每件家具只能陈列一次 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyModels.kt:29` |
| AND-0511 · 保留 | 完成成就后解锁家具 | 完成成就后解锁家具 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyModels.kt:30` |
| AND-0512 · 改写 | 家园 | 栖居 | 显示标签兼状态比较值（实施时拆开标签与状态）<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:42`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:49`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:71` |
| AND-0513 · 保留 | 成就 | 成就 | 显示标签兼状态比较值（实施时拆开标签与状态）<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:42`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:49`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:91` |
| AND-0514 · 保留 | 形象 | 形象 | 显示标签兼状态比较值（实施时拆开标签与状态）<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:42`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:49`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:64` |
| AND-0515 · 保留 | 读取失败，请重试 | 读取失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:43` |
| AND-0516 · 保留 | 已暂存 | 已暂存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:44` |
| AND-0517 · 保留 | 保存失败，请重新读取 | 保存失败，请重新读取 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:44` |
| AND-0518 · 改写 | 星图家园 | 栖居 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:48` |
| AND-0519 · 改写 | 我的远航 | 行迹 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:48` |
| AND-0520 · 改写 | 重读 | 刷新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:49` |
| AND-0521 · 保留 | 当前形象 | 当前形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:57`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:58` |
| AND-0522 · 保留 | ${p.achievements.count{it.unlocked}} / ${p.achievements.size} 航行成就 | ${p.achievements.count{it.unlocked}} / ${p.achievements.size} 航行成就 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:62` |
| AND-0523 · 改写 | 选择探索者 | 选择形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:65` |
| AND-0524 · 保留 | 头像星环 | 头像星环 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:67` |
| AND-0525 · 保留 | 成就称号 | 成就称号 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:68` |
| AND-0526 · 保留 | 账号资料 | 账号资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:69` |
| AND-0527 · 保留 | 选择位置，再布置家具 | 选择位置，再布置家具 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:72` |
| AND-0528 · 保留 | ${slot+1}号陈列位 | ${slot+1}号陈列位 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:84` |
| AND-0529 · 保留 | 收起家具 | 收起家具 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:84` |
| AND-0530 · 保留 | 待解锁 | 待解锁 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:87`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:315`（历史页面候选（未证明当前路由调用）） |
| AND-0531 · 保留 | 移动到此处 | 移动到此处 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:87` |
| AND-0532 · 保留 | 布置 | 布置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:87` |
| AND-0533 · 保留 | 已解锁 · 头像框 / 称号 / 家具 | 已解锁 · 头像框 / 称号 / 家具 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:92` |
| AND-0534 · 改写 | 星舰记录仪 | 航程记录仪 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:95`<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:24`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2873`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:298`（当前主流程页面或状态） |
| AND-0535 · 改写 | 学习轨迹 | 学习记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:95` |
| AND-0536 · 保留 | 卸下 | 卸下 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:103` |
| AND-0537 · 保留 | 已佩戴 | 已佩戴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:107` |
| AND-0538 · 保留 | 佩戴 | 佩戴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:107` |
| AND-0539 · 保留 | 日历读取失败 | 日历读取失败 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:117` |
| AND-0540 · 保留 | 日常打卡 | 日常打卡 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:122` |
| AND-0541 · 保留 | 打卡失败 | 打卡失败 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:123` |
| AND-0542 · 保留 | 今日已打卡 | 今日已打卡 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:123` |
| AND-0543 · 保留 | 打卡 | 打卡 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:123` |
| AND-0544 · 保留 | ${calendar?.totals?.studyMinutes?:0} 分钟 | ${calendar?.totals?.studyMinutes?:0} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:124` |
| AND-0545 · 保留 | 一 | 一 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:128`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:168`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:152`（共享组件（按调用入口确认可达性）） |
| AND-0546 · 保留 | 二 | 二 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:128`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:168`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:152`（共享组件（按调用入口确认可达性）） |
| AND-0547 · 保留 | 三 | 三 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:128`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:168`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:152`（共享组件（按调用入口确认可达性）） |
| AND-0548 · 保留 | 四 | 四 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:128`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:168`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:152`（共享组件（按调用入口确认可达性）） |
| AND-0549 · 保留 | 五 | 五 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:128`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:168`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:152`（共享组件（按调用入口确认可达性）） |
| AND-0550 · 保留 | 六 | 六 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:128`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:168`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:152`（共享组件（按调用入口确认可达性）） |
| AND-0551 · 保留 | 日 | 日 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:128`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:168`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:152`（共享组件（按调用入口确认可达性）） |
| AND-0552 · 保留 | 打卡浅绿 · 学习暖金 | 打卡浅绿 · 学习暖金 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:133` |
| AND-0553 · 改写 | 本月 ${calendar?.totals?.completedTasks?:0} 项完成 · ${calendar?.totals?.notesCreated?:0} 篇笔记 | 本月 ${calendar?.totals?.completedTasks?:0} 项完成 · ${calendar?.totals?.notesCreated?:0} 篇航记 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:136` |
| AND-0554 · 改写 | 欢迎登舰，探索者 | 欢迎归港 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:24` |
| AND-0555 · 改写 | 我是星芽。这里是课灵。每一门学科，都有一片值得探索的天地。那些暂时没弄懂的问题，就是我们接下来要去的地方。 | 这里是太微游。我叫重明，是陪你探索的 AI 伙伴。蓬莱是我们出发和归来的地方，窗外还有许多值得了解的世界。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:24` |
| AND-0556 · 改写 | 星图，等你添上下一笔 | 把故事带进星海 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:25` |
| AND-0557 · 改写 | 远处，是数学的几何群山、英语的书页城堡、历史的文明遗迹……每一个问题，都会成为新的坐标。 | 人们沿用古书里的名字，为远方的聚落、航路和造物命名。古老的故事留在这里，也有了新的生活。你可以从科学、历史、艺术，或任何感兴趣的主题开始。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:25` |
| AND-0558 · 改写 | 第一站，想去哪里 | 从一个问题出发 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:26` |
| AND-0559 · 改写 | 写下你想学的学科，再告诉我你的起点和目标。新的知识星球上，学习区域逐一点亮，第一条航线等待启程。 | 告诉我你想探索什么，以及现在的基础和目标。我们先看生成预览，再决定是否保存；遇到不清楚的地方，也可以一起核对资料。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:26` |
| AND-0560 · 改写 | 第一颗星球，由你选择 | 带着见闻回来 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:27` |
| AND-0561 · 改写 | 让我们一起一步一步探索这个知识星球的每一方寸文明！ | 你可以练习、记下想法，也可以把理解讲给我听。每次回来，航记和记录会留下这段经历；暂时没有答案的问题，也可以留待下次继续。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:27` |
| AND-0562 · 保留 | 序章 ${scene+1} / 4 | 序章 ${scene+1} / 4 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:43` |
| AND-0563 · 保留 | 显示全文 | 显示全文 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:49` |
| AND-0564 · 改写 | 继续航行 | 下一页 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:49` |
| AND-0565 · 改写 | 选择第一颗星球 | 开始探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:49` |
| AND-0566 · 改写 | 跳过故事 | 跳过介绍 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/journey/StoryDialog.kt:51` |
| AND-0567 · 保留 | 当前知识星图暂未读取，请重试 | 当前知识星图暂未读取，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/CourseGraphPreview.kt:27` |
| AND-0568 · 保留 | 知识星图 | 知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/CourseGraphPreview.kt:30` |
| AND-0569 · 保留 | 还没有知识点，编辑星图即可添加 | 还没有知识点，编辑星图即可添加 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/CourseGraphPreview.kt:33` |
| AND-0570 · 保留 | 请在编辑星图中保存布局 | 请在编辑星图中保存布局 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/CourseGraphPreview.kt:38` |
| AND-0571 · 保留 | 重新载入星图 | 重新载入星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/CourseGraphPreview.kt:44` |
| AND-0572 · 保留 | 编辑星图 | 编辑星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/CourseGraphPreview.kt:45` |
| AND-0573 · 保留 | 此请求编号已用于其他操作 | 此请求编号已用于其他操作 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/GuestStudyTimer.kt:22` |
| AND-0574 · 保留 | 已有未结束的学习，请先停止保存 | 已有未结束的学习，请先停止保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/GuestStudyTimer.kt:26` |
| AND-0575 · 保留 | 学习计时不存在 | 学习计时不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/learning/GuestStudyTimer.kt:32` |
| AND-0576 · 保留 | 学习计时已有更新，请刷新 | 学习计时已有更新，请刷新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/GuestStudyTimer.kt:33` |
| AND-0577 · 保留 | 计时状态已有变化 | 计时状态已有变化 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/GuestStudyTimer.kt:35` |
| AND-0578 · 保留 | ${ms.coerceAtLeast(0) / 1000} 秒 | ${ms.coerceAtLeast(0) / 1000} 秒 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningModels.kt:27` |
| AND-0579 · 保留 | ${ms / 60000} 分 ${ms / 1000 % 60} 秒 | ${ms / 60000} 分 ${ms / 1000 % 60} 秒 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningModels.kt:27` |
| AND-0580 · 改写 | 开启后记录学习时长，线下自学也可使用 | 开启后记录本次学习时长，线下自学也可使用；时长不等于知识掌握。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:28` |
| AND-0581 · 保留 | 记录已暂停 | 记录已暂停 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:35` |
| AND-0582 · 保留 | 学习中 | 学习中 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:35`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2876`（旧本地空间可达页面及其辅助） |
| AND-0583 · 保留 | 暂停记录 | 暂停记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:39`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2915`（旧本地空间可达页面及其辅助） |
| AND-0584 · 保留 | 继续记录 | 继续记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:39` |
| AND-0585 · 保留 | 结束并保存 | 结束并保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:40`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2924`（旧本地空间可达页面及其辅助） |
| AND-0586 · 保留 | 请先保存当前学习，再开始其他课程 | 请先保存当前学习，再开始其他课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:42` |
| AND-0587 · 改写 | 开启星舰记录仪 | 开启航程记录仪 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:44`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2903`（旧本地空间可达页面及其辅助） |
| AND-0588 · 保留 | 先选择一门课程 | 先选择一门课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:45` |
| AND-0589 · 保留 | 同步记录仪状态 | 同步记录仪状态 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:50` |
| AND-0590 · 保留 | 正在读取节点进度 | 正在读取节点进度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:58` |
| AND-0591 · 保留 | 已点亮 ${value.mastered} / ${value.total} 个知识点 | 已点亮 ${value.mastered} / ${value.total} 个知识点 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:60` |
| AND-0592 · 改写 | 教星芽通过的当前知识点 | 教重明通过的当前知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:62` |
| AND-0593 · 保留 | 计时状态暂未同步，请刷新后继续 | 计时状态暂未同步，请刷新后继续 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:30` |
| AND-0594 · 保留 | 节点进度暂未同步，请重试 | 节点进度暂未同步，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:43` |
| AND-0595 · 保留 | 本次已保存 ${studyTimerLabel(value.session.elapsedMs)} | 本次已保存 ${studyTimerLabel(value.session.elapsedMs)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:54` |
| AND-0596 · 保留 | 已有未结束的学习，请先停止并保存 | 已有未结束的学习，请先停止并保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:59` |
| AND-0597 · 保留 | 课程或计时已不存在，请刷新 | 课程或计时已不存在，请刷新 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:60` |
| AND-0598 · 保留 | 计时已在其他地方更新，请查看最新状态 | 计时已在其他地方更新，请查看最新状态 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:61` |
| AND-0599 · 保留 | 登录状态已失效，请重新登录 | 登录状态已失效，请重新登录 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:62` |
| AND-0600 · 保留 | 请选择有效的课程与任务 | 请选择有效的课程与任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:63` |
| AND-0601 · 保留 | 操作暂未确认。计时状态已保留，请刷新后再试 | 操作暂未确认。计时状态已保留，请刷新后再试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningViewModel.kt:64` |
| AND-0936 · 保留 | 专属形象暂未生成 | 专属形象暂未生成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/GenerationFailureCard.kt:13` |
| AND-0937 · 保留 | 生成提醒 | 生成提醒 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/GenerationFailureCard.kt:14` |
| AND-0938 · 保留 | 操作未完成 | 操作未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/GenerationFailureCard.kt:15` |
| AND-0939 · 保留 | 连接暂未完成 | 连接暂未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/GenerationFailureCard.kt:16` |
| AND-0940 · 保留 | 等待暂未完成 | 等待暂未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/GenerationFailureCard.kt:17` |
| AND-0941 · 保留 | ${generationStageLabels.getValue(safe.stage)}未完成 | ${generationStageLabels.getValue(safe.stage)}未完成 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/GenerationFailureCard.kt:18` |
| AND-0942 · 保留 | 生成未完成 | 生成未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/GenerationFailureCard.kt:19` |
| AND-0943 · 保留 | 入门 | 入门 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:18`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:73` |
| AND-0944 · 保留 | 记录尚未确认保存，请重试 | 记录尚未确认保存，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:55` |
| AND-0945 · 改写 | 星芽没有返回内容，请重试 | 重明没有返回内容，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:69` |
| AND-0946 · 保留 | 请缩短学科、基础或学习目标 | 请缩短学科、基础或学习目标 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:73` |
| AND-0947 · 保留 | 请选择有效语境和题量 | 请选择有效语境和题量 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:74` |
| AND-0948 · 保留 | 生成服务返回的任务无效，请重试 | 生成服务返回的任务无效，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:89` |
| AND-0949 · 保留 | 请填写修改要求（不超过800字） | 请填写修改要求（不超过800字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:98` |
| AND-0950 · 保留 | 请先生成星球 | 请先生成星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:99`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:133` |
| AND-0951 · 保留 | 请选择当前星球中的题目 | 请选择当前星球中的题目 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:100` |
| AND-0952 · 保留 | 探索：${it.title} | 探索：${it.title} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetApi.kt:123` |
| AND-0953 · 保留 | 知识星图内容数量异常 | 知识星图内容数量异常 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:14` |
| AND-0954 · 保留 | 知识星图关系无效 | 知识星图关系无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:16` |
| AND-0955 · 保留 | 知识星图层级不能循环 | 知识星图层级不能循环 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:21` |
| AND-0956 · 保留 | 知识星图加载较慢，请重试 | 知识星图加载较慢，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:40` |
| AND-0957 · 保留 | 初始知识星图 | 初始知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:42` |
| AND-0958 · 保留 | ${graph.nodes.size} 个知识点 · ${graph.edges.orEmpty().size} 条关系 | ${graph.nodes.size} 个知识点 · ${graph.edges.orEmpty().size} 条关系 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:44` |
| AND-0959 · 保留 | 生成预览不可保存布局 | 生成预览不可保存布局 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:48` |
| AND-0960 · 改写 | 重新载入星图 | 重新载入知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetGraphPreview.kt:59` |
| AND-0961 · 保留 | 题目不存在 | 题目不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:46` |
| AND-0962 · 保留 | 请先完成前面的探索区域 | 请先完成前面的探索区域 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:49` |
| AND-0963 · 保留 | 作答内容与题型不符 | 作答内容与题型不符 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:53` |
| AND-0964 · 保留 | 选项无效 | 选项无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:56` |
| AND-0965 · 保留 | 请选择选项 | 请选择选项 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:60` |
| AND-0966 · 保留 | 多选选项无效 | 多选选项无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:61` |
| AND-0967 · 保留 | 请完成排序 | 请完成排序 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:65` |
| AND-0968 · 保留 | 排序内容不完整 | 排序内容不完整 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:66` |
| AND-0969 · 保留 | 请填写答案（不超过500字） | 请填写答案（不超过500字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:71` |
| AND-0970 · 保留 | 请写下自己的理解（不超过2000字） | 请写下自己的理解（不超过2000字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:76` |
| AND-0971 · 保留 | 请先提交本次回答，再对照参考自核 | 请先提交本次回答，再对照参考自核 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:77` |
| AND-0972 · 改写 | 此题型需要更新课灵后再作答 | 此题型需要更新太微游后再作答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:80` |
| AND-0973 · 保留 | 游客会话已结束 | 游客会话已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:93` |
| AND-0974 · 保留 | 星球不存在 | 星球不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:99` |
| AND-0975 · 保留 | 此预览已过期，请重新生成星球 | 此预览已过期，请重新生成星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:107` |
| AND-0976 · 保留 | 重新生成的星球编号不一致 | 重新生成的星球编号不一致 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:109` |
| AND-0977 · 保留 | 请求编号冲突 | 请求编号冲突 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetModels.kt:125` |
| AND-0978 · 保留 | 单选 | 单选 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:15` |
| AND-0979 · 保留 | 多选 | 多选 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:16` |
| AND-0980 · 保留 | 判断 | 判断 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:17` |
| AND-0981 · 保留 | 填空 | 填空 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:18` |
| AND-0982 · 保留 | 排序 | 排序 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:19` |
| AND-0983 · 保留 | 简答自核 | 简答自核 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:20` |
| AND-0984 · 保留 | 新题型 | 新题型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:21` |
| AND-0985 · 保留 | 收起来源 | 收起来源 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:37` |
| AND-0986 · 保留 | 查看 ${sources.size} 条来源 | 查看 ${sources.size} 条来源 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:37` |
| AND-0987 · 保留 | 再做两道 | 再做两道 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:48` |
| AND-0988 · 保留 | 相似碎片搜索 | 相似碎片搜索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:48` |
| AND-0989 · 保留 | 相似碎片 ·  | 相似碎片 ·  | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:69` |
| AND-0990 · 保留 | 用自己的话回答 | 用自己的话回答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:83` |
| AND-0991 · 保留 | 填写答案 | 填写答案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:83` |
| AND-0992 · 保留 | 按顺序排列 | 按顺序排列 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:85` |
| AND-0993 · 保留 | 上移 | 上移 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:90` |
| AND-0994 · 保留 | 下移 | 下移 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:91` |
| AND-0995 · 改写 | 请更新课灵后使用此题型 | 请更新太微游后使用此题型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:96` |
| AND-0996 · 保留 | 提交探索 | 提交探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:98` |
| AND-0997 · 保留 | 重新尝试 | 重新尝试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:98` |
| AND-0998 · 保留 | 已完成自核 | 已完成自核 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:101` |
| AND-0999 · 保留 | 对照参考，检查自己的理解 | 对照参考，检查自己的理解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:101` |
| AND-1000 · 保留 | 已逐项核对，记录自评 | 已逐项核对，记录自评 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:104` |
| AND-1001 · 保留 | 自核记录，不计为模型判分 | 自核记录，不计为模型判分 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:105` |
| AND-1002 · 保留 | 与参考答案一致 | 与参考答案一致 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:107` |
| AND-1003 · 保留 | 还有一处值得再想想 | 还有一处值得再想想 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:107` |
| AND-1004 · 保留 | 参考答案：$reference | 参考答案：$reference | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:113` |
| AND-1005 · 保留 | 调整这道题 | 调整这道题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:118`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:175` |
| AND-1006 · 保留 | 例如：换成情境题，比较两种不同语境 | 例如：换成情境题，比较两种不同语境 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:118` |
| AND-1007 · 保留 | 收起修改要求 | 收起修改要求 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:125` |
| AND-1008 · 保留 | 修改要求 | 修改要求 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:127` |
| AND-1009 · 保留 | 按要求重新生成 | 按要求重新生成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:128` |
| AND-1010 · 保留 | 收起辨析 | 收起辨析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:136` |
| AND-1011 · 保留 | 查看不同含义与边界 | 查看不同含义与边界 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:136` |
| AND-1012 · 保留 | 比较与联系 | 比较与联系 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:143` |
| AND-1013 · 保留 | 适用边界 | 适用边界 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:145` |
| AND-1014 · 保留 | 题面材料： | 题面材料： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMedia.kt:50` |
| AND-1015 · 保留 | \n原文： | \n原文： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMedia.kt:50` |
| AND-1016 · 保留 | 题面图示： | 题面图示： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMedia.kt:52` |
| AND-1017 · 保留 | \n图中文字： | \n图中文字： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMedia.kt:54` |
| AND-1018 · 保留 | 打开题面原文 | 打开题面原文 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMediaPanel.kt:37` |
| AND-1019 · 保留 | 放大图示 | 放大图示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMediaPanel.kt:43` |
| AND-1020 · 保留 | 收起图示文字 | 收起图示文字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMediaPanel.kt:44` |
| AND-1021 · 保留 | 图示文字 | 图示文字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMediaPanel.kt:44` |
| AND-1022 · 保留 | 图示暂无法显示 | 图示暂无法显示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMediaPanel.kt:47` |
| AND-1023 · 保留 | 返回题目 | 返回题目 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionMediaPanel.kt:54` |
| AND-1024 · 保留 | 语境与学习要求最多 1200 字元 | 语境与学习要求最多 1200 字元 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:49` |
| AND-1025 · 保留 | 最多填写 3 条资料链接 | 最多填写 3 条资料链接 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:50` |
| AND-1026 · 保留 | 请填写完整的公开 http 或 https 网页链接，不含登录凭据 | 请填写完整的公开 http 或 https 网页链接，不含登录凭据 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:58` |
| AND-1027 · 保留 | 每条资料链接规范化后最多 300 字符，请提供原页面的较短正式链接 | 每条资料链接规范化后最多 300 字符，请提供原页面的较短正式链接 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:59` |
| AND-1028 · 保留 | 登录尚未完成 | 登录尚未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:64` |
| AND-1029 · 保留 | 登录后重新尝试 | 登录后重新尝试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:64` |
| AND-1030 · 保留 | 模型航线尚未接通 | 模型航线尚未接通 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:65` |
| AND-1031 · 保留 | 检查配置后重新尝试 | 检查配置后重新尝试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:65` |
| AND-1032 · 保留 | 星际乱流 | 星际乱流 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:66` |
| AND-1033 · 保留 | 继续搜索 | 继续搜索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:66` |
| AND-1034 · 保留 | 乱星磁暴 | 乱星磁暴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:67` |
| AND-1035 · 保留 | 校准锚点，重新搜索 | 校准锚点，重新搜索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:67` |
| AND-1036 · 改写 | 黑洞边界 | 待探索记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:68` |
| AND-1037 · 保留 | 补充语境，重新探索 | 补充语境，重新探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:68` |
| AND-1038 · 改写 | 该星球目前在黑洞的另一端，已记录至星际开发者中控，等待联盟星舰开辟后再来探索。 | 已保存为待探索记录。你可以稍后恢复主题和设置，补充资料后重新尝试。报告保存不表示人工已接单。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecovery.kt:70` |
| AND-1039 · 保留 | 配置自己的模型 | 配置自己的模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:33` |
| AND-1040 · 保留 | 保留主题、基础与题量，重新联网检索并生成。 | 保留主题、基础与题量，重新联网检索并生成。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:35` |
| AND-1041 · 改写 | 正在记录… | 正在保存记录… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:41` |
| AND-1042 · 改写 | 记录至中控，稍后探索 | 保存待探索记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:41` |
| AND-1043 · 保留 | 飞盘 | 飞盘 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:56` |
| AND-1044 · 保留 | 你想探索哪种飞盘？ | 你想探索哪种飞盘？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:57` |
| AND-1045 · 保留 | 团队 | 团队 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:59`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:61` |
| AND-1046 · 保留 | 掷准 | 掷准 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:59`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:61` |
| AND-1047 · 保留 | 其他 | 其他 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:59` |
| AND-1048 · 保留 | 这里的飞盘指团队飞盘。 | 这里的飞盘指团队飞盘。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:61` |
| AND-1049 · 保留 | 这里的飞盘指掷准飞盘。 | 这里的飞盘指掷准飞盘。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:61` |
| AND-1050 · 保留 | 这里的飞盘指： | 这里的飞盘指： | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:61` |
| AND-1051 · 保留 | 语境与学习要求 | 语境与学习要求 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:68` |
| AND-1052 · 保留 | 这里指什么？这次想弄懂什么？ | 这里指什么？这次想弄懂什么？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:69` |
| AND-1053 · 保留 | 资料链接 · 每行一条，最多 3 条 | 资料链接 · 每行一条，最多 3 条 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:70` |
| AND-1054 · 保留 | 每条规范化后最多 300 字符 | 每条规范化后最多 300 字符 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:71` |
| AND-1055 · 保留 | 待探索 · ${report.level} · ${report.questionCount} 题 | 待探索 · ${report.level} · ${report.questionCount} 题 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:78` |
| AND-1056 · 保留 | 恢复探索设置 | 恢复探索设置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetRecoveryPanel.kt:81` |
| AND-1057 · 保留 | 学习导航 | 学习导航 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:23` |
| AND-1058 · 保留 | 探索练习 | 探索练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:23`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:97` |
| AND-1059 · 改写 | 日志 | 航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:63` |
| AND-1060 · 保留 | 探索记录 ${planet.progress.completedRegionIds.size} / ${planet.draft.regions.size} | 探索记录 ${planet.progress.completedRegionIds.size} / ${planet.draft.regions.size} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:91` |
| AND-1061 · 保留 | 回看学习 | 回看学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:98` |
| AND-1062 · 保留 | 探索区域 | 探索区域 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:100` |
| AND-1063 · 保留 | 先完成：${region.prerequisiteIds.filterNot { it in planet.progress.completedRegionIds }.mapNotNull { id -&gt; planet.draft.regions.find { it.id == id }?.title }.joinToString("、")} | 先完成：${region.prerequisiteIds.filterNot { it in planet.progress.completedRegionIds }.mapNotNull { id -&gt; planet.draft.regions.find { it.id == id }?.title }.joinToString("、")} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:104` |
| AND-1064 · 保留 | 相似碎片 | 相似碎片 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:115` |
| AND-1065 · 保留 | 开始本区练习 | 开始本区练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:121` |
| AND-1066 · 改写 | 换我教星芽 | 换我教重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:124`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:142` |
| AND-1067 · 改写 | 把所学讲清楚，带星芽探索新情境 | 把所学讲给重明听，再一起检查新情境中的理解。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:124` |
| AND-1068 · 改写 | 航行日志 | 航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:136` |
| AND-1069 · 改写 | 这次发现了什么，下次想弄懂什么？ | 这次弄明白了什么，还有什么想继续查证？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:137` |
| AND-1070 · 保留 | 保存发现 | 保存发现 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:138` |
| AND-1071 · 保留 | 安排下一次探索 | 安排下一次探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:139` |
| AND-1072 · 保留 | 查看学习任务 | 查看学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:140` |
| AND-1073 · 保留 | 本次讲清哪个知识点 | 本次讲清哪个知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:148` |
| AND-1074 · 改写 | 选择一个知识点，开始教星芽 | 选择一个知识点，开始教重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:151` |
| AND-1075 · 保留 | 查看原区域教学档案 | 查看原区域教学档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:152` |
| AND-1076 · 改写 | 星球已抵达 | 星球已准备好，请先查看内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:162` |
| AND-1077 · 保留 | ${region.questions.size} 道探索题 · 约 ${region.estimatedMinutes} 分钟 | ${region.questions.size} 道探索题 · 约 ${region.estimatedMinutes} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:168` |
| AND-1078 · 保留 | ${if (question.similarTo.isNullOrBlank()) "" else "相似碎片 · "}${planetQuestionLabel(question.kind)}：${question.prompt} | ${if (question.similarTo.isNullOrBlank()) "" else "相似碎片 · "}${planetQuestionLabel(question.kind)}：${question.prompt} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:170` |
| AND-1079 · 保留 | 例如：换成生活情境题，增加辨析深度 | 例如：换成生活情境题，增加辨析深度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:175` |
| AND-1080 · 保留 | 确认星球，开始探索 | 确认星球，开始探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:178` |
| AND-1081 · 保留 | 调整目标，重新生成 | 调整目标，重新生成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:179` |
| AND-1082 · 改写 | 我的知识星图 | 星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:182` |
| AND-1083 · 保留 | 回看启航故事 | 回看启航故事 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:183` |
| AND-1084 · 保留 | 命名你的第一颗星球 | 命名你的第一颗星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:186` |
| AND-1085 · 保留 | 探索新的学科 | 探索新的学科 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:186` |
| AND-1086 · 保留 | 数学 | 数学 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1087 · 保留 | 英语 | 英语 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1088 · 保留 | 历史 | 历史 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1089 · 保留 | 计算机 | 计算机 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1090 · 保留 | 经济 | 经济 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1091 · 保留 | 政治 | 政治 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1092 · 保留 | 语文 | 语文 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1093 · 保留 | 物理 | 物理 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1094 · 保留 | 化学 | 化学 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1095 · 保留 | 生物 | 生物 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1096 · 保留 | 地理 | 地理 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1097 · 保留 | 艺术 | 艺术 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:188` |
| AND-1098 · 保留 | 选择$name | 选择$name | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:190` |
| AND-1099 · 保留 | 想探索的主题 | 想探索的主题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:195` |
| AND-1100 · 保留 | 学科、概念或网络流行语 | 学科、概念或网络流行语 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:195` |
| AND-1101 · 保留 | 探索语境 | 探索语境 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:196` |
| AND-1102 · 保留 | 综合辨析 | 综合辨析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:196` |
| AND-1103 · 保留 | 通识与原义 | 通识与原义 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:196` |
| AND-1104 · 保留 | 网络文化与流行用法 | 网络文化与流行用法 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:196` |
| AND-1105 · 保留 | 当前基础（选填） | 当前基础（选填） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:197` |
| AND-1106 · 保留 | 这次想学会什么（选填） | 这次想学会什么（选填） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:198` |
| AND-1107 · 保留 | 探索题量 | 探索题量 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:202` |
| AND-1108 · 保留 | 6 题 · 轻探索 | 6 题 · 轻探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:202` |
| AND-1109 · 保留 | 12 题 · 标准航程 | 12 题 · 标准航程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:202` |
| AND-1110 · 保留 | 18 题 · 深入探索 | 18 题 · 深入探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:202` |
| AND-1111 · 保留 | 生成专属星球形象 | 生成专属星球形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:203` |
| AND-1112 · 保留 | 尚未配置模型 | 尚未配置模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:206`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:41` |
| AND-1113 · 保留 | 模型服务 | 模型服务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:211`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:47`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:80`（当前主流程页面或状态） |
| AND-1114 · 保留 | 模型 | 模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:213`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:49` |
| AND-1115 · 保留 | 请稍候… | 请稍候… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:216`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:63` |
| AND-1116 · 改写 | 生成我的学习星球 | 生成探索星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:216` |
| AND-1117 · 保留 | 确认后保存到账号 | 确认后保存到账号 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:217` |
| AND-1118 · 保留 | 待探索记录 | 待探索记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:220` |
| AND-1119 · 保留 | 回看序章 | 回看序章 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:232` |
| AND-1120 · 保留 | 重绘星球形象 | 重绘星球形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:252` |
| AND-1121 · 保留 | 例如：青绿色星环，加入象征主题的建筑 | 例如：青绿色星环，加入象征主题的建筑 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:252` |
| AND-1122 · 保留 | AI 生成内容，待核对 | AI 生成内容，待核对 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:258` |
| AND-1123 · 保留 | 请填写问题（不超过1200字） | 请填写问题（不超过1200字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:16` |
| AND-1124 · 保留 | 请选择可用模型 | 请选择可用模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:17` |
| AND-1125 · 改写 | 你是星芽，请围绕这道练习给予循序渐进的提示，先帮助理解概念和思路，不直接揭示答案。区分事实和推测，资料不足时说明，不编造来源。\n | 你是重明，请围绕这道练习给予循序渐进的提示，先帮助理解概念和思路，不直接揭示答案。区分事实和推测，资料不足时说明，不编造来源。\n | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:19` |
| AND-1126 · 保留 | 主题： | 主题： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:20` |
| AND-1127 · 保留 | \n学习区域： | \n学习区域： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:20` |
| AND-1128 · 保留 | \n题型： | \n题型： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:21` |
| AND-1129 · 保留 | \n题干： | \n题干： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:21` |
| AND-1130 · 保留 | \n选项：\n | \n选项：\n | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:22` |
| AND-1131 · 保留 | \n我的问题： | \n我的问题： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:23` |
| AND-1132 · 保留 | 题目与提问过长，请缩短问题后重试 | 题目与提问过长，请缩短问题后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:25` |
| AND-1133 · 保留 | 本题题面材料 | 本题题面材料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:38` |
| AND-1134 · 保留 | 公共模型暂不可用，可配置自己的模型 | 公共模型暂不可用，可配置自己的模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:59` |
| AND-1135 · 保留 | 模型目录暂未读取，可重试或配置自己的模型 | 模型目录暂未读取，可重试或配置自己的模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:61` |
| AND-1136 · 保留 | 请先打开星球 | 请先打开星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:73` |
| AND-1137 · 改写 | 题目已变化，请重新打开问星芽 | 题目已变化，请重新打开问重明 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:74`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:83` |
| AND-1138 · 保留 | 请先配置自己的模型 | 请先配置自己的模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:78` |
| AND-1139 · 保留 | 请选择可用的公共模型 | 请选择可用的公共模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:81` |
| AND-1140 · 保留 | 请检查问题和模型设置 | 请检查问题和模型设置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:87` |
| AND-1141 · 保留 | 请求频繁，请稍后再试 | 请求频繁，请稍后再试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:88` |
| AND-1142 · 保留 | 登录或模型权限未通过，请检查配置 | 登录或模型权限未通过，请检查配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:89` |
| AND-1143 · 改写 | 星芽暂未回应，问题已保留，请重试 | 重明暂未回应，问题已保留，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutor.kt:90` |
| AND-1144 · 保留 | 返回作答 | 返回作答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:35` |
| AND-1145 · 保留 | 重新读取模型 | 重新读取模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:45` |
| AND-1146 · 保留 | 我：${turn.question} | 我：${turn.question} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:54` |
| AND-1147 · 保留 | 停止等待 | 停止等待 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:60` |
| AND-1148 · 保留 | 哪里还没想明白？ | 哪里还没想明白？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:62` |
| AND-1149 · 改写 | 请星芽提示 | 请重明提示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:63` |
| AND-1150 · 保留 | 资料不足，请补充语境或缩小主题 | 资料不足，请补充语境或缩小主题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:56` |
| AND-1151 · 保留 | 生成服务暂不可用，请稍后重试或检查模型配置 | 生成服务暂不可用，请稍后重试或检查模型配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:57` |
| AND-1152 · 保留 | 账号或模型权限未通过，请检查登录与模型配置 | 账号或模型权限未通过，请检查登录与模型配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:58` |
| AND-1153 · 保留 | 模型返回的星球不完整，请重新生成 | 模型返回的星球不完整，请重新生成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:59` |
| AND-1154 · 保留 | 资料或请求已变化，请刷新后重试 | 资料或请求已变化，请刷新后重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:60` |
| AND-1155 · 保留 | 模型请求受限，请稍后重试 | 模型请求受限，请稍后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:61` |
| AND-1156 · 保留 | 请检查输入 | 请检查输入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:62` |
| AND-1157 · 保留 | 请求未完成，输入仍保留，请检查网络后重试 | 请求未完成，输入仍保留，请检查网络后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:63` |
| AND-1158 · 保留 | 暂时无法读取模型目录，可配置自己的模型 | 暂时无法读取模型目录，可配置自己的模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:68` |
| AND-1159 · 保留 | 待探索记录暂未读取，可刷新重试 | 待探索记录暂未读取，可刷新重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:70` |
| AND-1160 · 保留 | 尚未确认记录成功，输入已保留，请重试 | 尚未确认记录成功，输入已保留，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:119` |
| AND-1161 · 保留 | 围绕这道题的知识点，搜索并生成两道同题型的新练习 | 围绕这道题的知识点，搜索并生成两道同题型的新练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:129` |
| AND-1162 · 保留 | 重新生成结果不完整，原内容已保留 | 重新生成结果不完整，原内容已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:137` |
| AND-1163 · 保留 | 星球形象已更新 | 星球形象已更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:138` |
| AND-1164 · 保留 | 已找到两道相似碎片 | 已找到两道相似碎片 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:138` |
| AND-1165 · 保留 | 探索题已更新 | 探索题已更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:138` |
| AND-1166 · 保留 | 写下这次的发现 | 写下这次的发现 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:156` |
| AND-1167 · 保留 | 本次发现\n${reflection.trim()}\n\n学习目标\n${region.objectives.joinToString("\n")}\n\nAI 生成内容待核对 | 本次发现\n${reflection.trim()}\n\n学习目标\n${region.objectives.joinToString("\n")}\n\nAI 生成内容待核对 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:157` |
| AND-1168 · 改写 | 已写入航行日志 | 已写入航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:158` |
| AND-1169 · 保留 | 探索：${region.title} | 探索：${region.title} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:161` |
| AND-1170 · 保留 | 已加入学习任务 | 已加入学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetViewModel.kt:162` |
| AND-1171 · 改写 | 好奇心，是探索的第一束光。 | 好奇让我们出发，证据让我们辨清方向。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:27` |
| AND-1172 · 改写 | 把问题装进行囊，沿着线索出发。 | 带着问题出发，也为新的发现留出位置。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:27` |
| AND-1173 · 改写 | 每一次追问，都在拓宽知识星图。 | 每一次追问，都可能让原有的认识更清楚。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:27` |
| AND-1174 · 改写 | 星芽陪你寻找下一条航线。 | 重明与你同行，方向仍由你来决定。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:27` |
| AND-1175 · 保留 | 勾勒星球轮廓 | 勾勒星球轮廓 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:38` |
| AND-1176 · 保留 | 重组探索题 | 重组探索题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:38` |
| AND-1177 · 保留 | 搜寻相似碎片 | 搜寻相似碎片 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:38` |
| AND-1178 · 保留 | 点亮新的知识星球 | 点亮新的知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:38` |
| AND-1179 · 保留 | 停止 | 停止 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:51`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:132`（当前主流程页面或状态） |
| AND-1180 · 保留 | 本次探索暂未完成 | 本次探索暂未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:53` |
| AND-1181 · 保留 | 等待服务响应 | 等待服务响应 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:56`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:39` |
| AND-1182 · 保留 | 输入与原内容已保留 | 输入与原内容已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:56` |
| AND-1183 · 保留 | ${planetWorkStageLabel(step.id)} · ${if (active) planetWorkActivityLabel(step.activity) else "等待已结束"} | ${planetWorkStageLabel(step.id)} · ${if (active) planetWorkActivityLabel(step.activity) else "等待已结束"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:72` |
| AND-1184 · 保留 | 检索 | 检索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:94` |
| AND-1185 · 保留 | 编排 | 编排 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:94` |
| AND-1186 · 保留 | 核对 | 核对 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:94` |
| AND-1187 · 保留 | 设计 | 设计 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:94` |
| AND-1188 · 保留 | 绘制 | 绘制 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:94` |
| AND-1189 · 保留 | 收拢 | 收拢 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:94` |
| AND-1190 · 保留 | 等待结束 | 等待结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:95` |
| AND-1191 · 保留 | 未完成 | 未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:95` |
| AND-1192 · 保留 | 已跳过 | 已跳过 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:95`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:35`（当前主流程页面或状态） |
| AND-1193 · 保留 | 待开始 | 待开始 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:95` |
| AND-1194 · 改写 | 搜集知识碎片 | 沿线搜集资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:30` |
| AND-1195 · 改写 | 编织学习航线 | 整理探索路线 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:30` |
| AND-1196 · 改写 | 核对知识坐标 | 核对内容与依据 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:30` |
| AND-1197 · 改写 | 寻找星球模样 | 准备星球形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:31` |
| AND-1198 · 保留 | 绘制星球形象 | 绘制星球形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:31` |
| AND-1199 · 改写 | 收拢启航行囊 | 整理并保存探索内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:31` |
| AND-1200 · 改写 | 准备探索 | 准备远游 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:32` |
| AND-1201 · 保留 | 联网检索中 | 联网检索中 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:35` |
| AND-1202 · 保留 | 正在组织内容 | 正在组织内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:35` |
| AND-1203 · 保留 | 正在检查结构 | 正在检查结构 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:35` |
| AND-1204 · 保留 | 正在核对内容 | 正在核对内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:36` |
| AND-1205 · 保留 | 正在修订并复核 | 正在修订并复核 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:36` |
| AND-1206 · 保留 | 正在检索形象 | 正在检索形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:36` |
| AND-1207 · 保留 | 正在设计形象 | 正在设计形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:37` |
| AND-1208 · 保留 | 正在参考原图 | 正在参考原图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:37` |
| AND-1209 · 保留 | 正在绘制 | 正在绘制 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:37` |
| AND-1210 · 保留 | 沿用本次资料 | 沿用本次资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:38` |
| AND-1211 · 保留 | 准备就绪 | 准备就绪 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:38`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:410`（历史页面候选（未证明当前路由调用）） |
| AND-1212 · 保留 | 暂未完成 | 暂未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkProgress.kt:39` |
| AND-1213 · 保留 | 形象地址不可用 | 形象地址不可用 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/SubjectPlanetArt.kt:51` |
| AND-1214 · 保留 | 重试图片 | 重试图片 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/planet/SubjectPlanetArt.kt:57` |
| AND-1215 · 保留 | 节点教学尚未接入 | 节点教学尚未接入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:26` |
| AND-1216 · 保留 | 附件服务尚未接入 | 附件服务尚未接入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:28`<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:29`<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:31` |
| AND-1217 · 保留 | 知识点已变化，请新建教学档案 | 知识点已变化，请新建教学档案 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:53` |
| AND-1218 · 保留 | 游客体验已结束 | 游客体验已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:55` |
| AND-1219 · 保留 | 教学档案凭据已失效 | 教学档案凭据已失效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:58` |
| AND-1220 · 保留 | 教学档案编号无效 | 教学档案编号无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:60` |
| AND-1221 · 保留 | 游客节点教学需要先生成学习星球 | 游客节点教学需要先生成学习星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:73` |
| AND-1222 · 保留 | 未收到教学档案凭据，请重试 | 未收到教学档案凭据，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:85`<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:102` |
| AND-1223 · 保留 | 请选择当前星球的学习区域 | 请选择当前星球的学习区域 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:91` |
| AND-1224 · 保留 | 请写下讲解，最多4000字 | 请写下讲解，最多4000字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackApi.kt:109` |
| AND-1225 · 保留 | 附件 | 附件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:43` |
| AND-1226 · 保留 | 文件超过 ${caps.maxFileBytes / 1024} KiB，请拆分后选择 | 文件超过 ${caps.maxFileBytes / 1024} KiB，请拆分后选择 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:47` |
| AND-1227 · 保留 | 无法读取这个文件，请重新选择 | 无法读取这个文件，请重新选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:50` |
| AND-1228 · 保留 | 文件内容无法读取 | 文件内容无法读取 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:53` |
| AND-1229 · 保留 | 文件读取已暂停，请移除后重新选择 | 文件读取已暂停，请移除后重新选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:56` |
| AND-1230 · 保留 | 文件读取失败，请移除后重新选择 | 文件读取失败，请移除后重新选择 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:57`<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:149` |
| AND-1231 · 保留 | 配合讲解的文件 | 配合讲解的文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:62` |
| AND-1232 · 保留 | 刷新附件服务 | 刷新附件服务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:64` |
| AND-1233 · 保留 | 附件解析暂未启用 | 附件解析暂未启用 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:65` |
| AND-1234 · 保留 | ${caps.formats.joinToString(" / ") { attachmentFormatLabel(it) }} · 每份 ${caps.maxFileBytes / 1024} KiB 以内 | ${caps.formats.joinToString(" / ") { attachmentFormatLabel(it) }} · 每份 ${caps.maxFileBytes / 1024} KiB 以内 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:67` |
| AND-1235 · 保留 | 选择文件 | 选择文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:69` |
| AND-1236 · 保留 | 本档文件 | 本档文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:70`<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:111` |
| AND-1237 · 保留 | 正在读取与上传 | 正在读取与上传 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:77` |
| AND-1238 · 保留 | 正在解析 | 正在解析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:77` |
| AND-1239 · 保留 | 图像解析文字已返回 | 图像解析文字已返回 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:77` |
| AND-1240 · 保留 | 文字解析已返回 | 文字解析已返回 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:77` |
| AND-1241 · 保留 | 解析已取消 | 解析已取消 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:77` |
| AND-1242 · 保留 | 解析未完成 | 解析未完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:77` |
| AND-1243 · 保留 | 已选 ${file.spanIds.size} 段 · ${teachbackSelectedChars(listOf(file))} 字元 | 已选 ${file.spanIds.size} 段 · ${teachbackSelectedChars(listOf(file))} 字元 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:82` |
| AND-1244 · 保留 | 预览并选择片段 | 预览并选择片段 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:83` |
| AND-1245 · 保留 | 刷新解析 | 刷新解析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:86` |
| AND-1246 · 保留 | 重试解析 | 重试解析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:86` |
| AND-1247 · 保留 | 取消解析 | 取消解析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:87` |
| AND-1248 · 保留 | 移除选择 | 移除选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:88` |
| AND-1249 · 保留 | 本次选用 ${teachbackSelectedChars(state.draft.attachments)} / ${caps?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS} 字元，讲解仅使用勾选片段。 | 本次选用 ${teachbackSelectedChars(state.draft.attachments)} / ${caps?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS} 字元，讲解仅使用勾选片段。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:92` |
| AND-1250 · 保留 | 勾选要配合这次讲解的片段 · ${teachbackSelectedChars(state.draft.attachments)} / ${caps?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS} 字元 | 勾选要配合这次讲解的片段 · ${teachbackSelectedChars(state.draft.attachments)} / ${caps?.maxSelectedChars ?: TEACHBACK_ATTACHMENT_MAX_CHARS} 字元 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:98` |
| AND-1251 · 保留 | 此片段暂无法读取，请刷新解析 | 此片段暂无法读取，请刷新解析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:106` |
| AND-1252 · 保留 | 保留选择 | 保留选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:110` |
| AND-1253 · 保留 | 返回讲解 | 返回讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:117` |
| AND-1254 · 保留 | 第 $page 页 · 片段 ${ordinal + 1} | 第 $page 页 · 片段 ${ordinal + 1} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:121` |
| AND-1255 · 保留 | 片段 ${ordinal + 1} | 片段 ${ordinal + 1} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:121` |
| AND-1256 · 保留 | 收起本次文件片段 | 收起本次文件片段 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:126` |
| AND-1257 · 保留 | 查看本次使用的 ${files.size} 份文件 | 查看本次使用的 ${files.size} 份文件 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:126` |
| AND-1258 · 保留 | ${attachmentFormatLabel(file.format)} · 选用 ${file.spans.sumOf { it.text.length }} 字元 | ${attachmentFormatLabel(file.format)} · 选用 ${file.spans.sumOf { it.text.length }} 字元 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:129` |
| AND-1259 · 保留 | 第 $it 页 ·  | 第 $it 页 ·  | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:131` |
| AND-1260 · 保留 | 所选片段 ${index + 1} | 所选片段 ${index + 1} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachmentPanel.kt:131` |
| AND-1261 · 保留 | 文件内容与格式不符，请重新选择原文件 | 文件内容与格式不符，请重新选择原文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:17` |
| AND-1262 · 保留 | 文件超过读取范围，请压缩图片或按章节拆分 | 文件超过读取范围，请压缩图片或按章节拆分 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:18` |
| AND-1263 · 保留 | 当前无法读取这种文件，可先使用 TXT、Markdown 或文字 PDF | 当前无法读取这种文件，可先使用 TXT、Markdown 或文字 PDF | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:19` |
| AND-1264 · 保留 | 本档案最多保留 30 份附件，请另开教学档案 | 本档案最多保留 30 份附件，请另开教学档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:20` |
| AND-1265 · 保留 | 请等附件读取完成并预览后再发送讲解 | 请等附件读取完成并预览后再发送讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:21` |
| AND-1266 · 保留 | 附件版本或片段未能对应，请重新预览选择 | 附件版本或片段未能对应，请重新预览选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:22` |
| AND-1267 · 保留 | 每次最多选 3 份附件、合计 6000 字元，请缩小本次讲解范围 | 每次最多选 3 份附件、合计 6000 字元，请缩小本次讲解范围 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:23` |
| AND-1268 · 保留 | 未能可靠读取这份文件，请检查文件或改用文字内容；未将其作为教学依据 | 未能可靠读取这份文件，请检查文件或改用文字内容；未将其作为教学依据 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:24` |
| AND-1269 · 保留 | 未读到可用文字，请改用可辨认的图片或文字文件 | 未读到可用文字，请改用可辨认的图片或文字文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:25` |
| AND-1270 · 保留 | PDF 解析超时，请拆分文件后重试 | PDF 解析超时，请拆分文件后重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:26` |
| AND-1271 · 保留 | PDF 无法解析，请检查是否加密或损坏 | PDF 无法解析，请检查是否加密或损坏 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:27` |
| AND-1272 · 保留 | 提取文字超过 10 万字元，请按章节拆分 | 提取文字超过 10 万字元，请按章节拆分 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:28` |
| AND-1273 · 保留 | 文件读取结果不完整或格式异常，未作为教学依据，请重新解析 | 文件读取结果不完整或格式异常，未作为教学依据，请重新解析 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:29` |
| AND-1274 · 保留 | 文件为空或超过 ${limits.maxFileBytes / 1024} KiB，请拆分后选择 | 文件为空或超过 ${limits.maxFileBytes / 1024} KiB，请拆分后选择 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:51` |
| AND-1275 · 保留 | 此格式的解析尚未启用，请选择当前可用格式 | 此格式的解析尚未启用，请选择当前可用格式 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:57` |
| AND-1276 · 保留 | 文件名不可为空 | 文件名不可为空 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:59` |
| AND-1277 · 保留 | TXT / Markdown 需要 UTF-8 编码，请转换后重试 | TXT / Markdown 需要 UTF-8 编码，请转换后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:62` |
| AND-1278 · 保留 | 文件没有可用文字 | 文件没有可用文字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackAttachments.kt:63` |
| AND-1279 · 改写 | 讲给星芽 | 讲给重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackModels.kt:38`<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:124` |
| AND-1280 · 保留 | 补讲疑点 | 补讲疑点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackModels.kt:38` |
| AND-1281 · 保留 | 换个情境再教 | 换个情境再教 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackModels.kt:38` |
| AND-1282 · 保留 | 教学档案 | 教学档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackModels.kt:38`<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:50` |
| AND-1283 · 改写 | 本次教星芽：${node.name} | 本次教重明：${node.name} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:28` |
| AND-1284 · 改写 | 这次，换你教星芽 | 这次，换你教重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:40` |
| AND-1285 · 改写 | 你是老师，星芽是学员。讲清原因，回应疑问，再换一个情境试着解释。 | 你是老师，重明是学员。讲清原因，回应疑问，再换一个情境试着解释。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:41` |
| AND-1286 · 保留 | 讲解 | 讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:43` |
| AND-1287 · 保留 | 补讲 | 补讲 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:43` |
| AND-1288 · 保留 | 迁移 | 迁移 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:43` |
| AND-1289 · 保留 | 刷新档案 | 刷新档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:49` |
| AND-1290 · 保留 | 收起档案 | 收起档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:50` |
| AND-1291 · 保留 | ${item.regionTitle} · 第 ${item.round} 轮 | ${item.regionTitle} · 第 ${item.round} 轮 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:55` |
| AND-1292 · 保留 | 我来当老师 | 我来当老师 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:62` |
| AND-1293 · 保留 | ${session.regionTitle} · 第 ${session.round} 轮 | ${session.regionTitle} · 第 ${session.round} 轮 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:65` |
| AND-1294 · 保留 | 讲义已更新。这份档案保留供回看，新建档案后可继续教。 | 讲义已更新。这份档案保留供回看，新建档案后可继续教。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:67` |
| AND-1295 · 保留 | 本次使用创建档案时的讲义 | 本次使用创建档案时的讲义 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:68` |
| AND-1296 · 保留 | 查看本次讲义 | 查看本次讲义 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:69` |
| AND-1297 · 保留 | 我 · 老师 / 第 ${turn.round} 轮 · ${teachbackPhaseLabel(turn.phase)} | 我 · 老师 / 第 ${turn.round} 轮 · ${teachbackPhaseLabel(turn.phase)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:73` |
| AND-1298 · 保留 | 参考了讲义或文件 | 参考了讲义或文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:75` |
| AND-1299 · 保留 | 本次未标记参考资料 | 本次未标记参考资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:75` |
| AND-1300 · 保留 | 本次等待已取消，讲解原文保留 | 本次等待已取消，讲解原文保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:78` |
| AND-1301 · 改写 | 星芽暂未回应，讲解原文保留 | 重明暂未回应，讲解原文保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:78` |
| AND-1302 · 保留 | 接着修改这段讲解 | 接着修改这段讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:79` |
| AND-1303 · 改写 | 星芽 · 学员 | 重明 · 学员 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:85` |
| AND-1304 · 改写 | 星芽的复述 | 重明的复述 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:87` |
| AND-1305 · 改写 | 星芽想问 | 重明想问 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:88` |
| AND-1306 · 保留 | 这一轮的教学回看 | 这一轮的教学回看 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:91` |
| AND-1307 · 保留 | 讲解中已有的依据 | 讲解中已有的依据 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:92` |
| AND-1308 · 保留 | 还需要补讲 | 还需要补讲 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:93` |
| AND-1309 · 保留 | 新情境中的解释 | 新情境中的解释 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:94` |
| AND-1310 · 保留 | 下一步 | 下一步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:95`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:904`（共享组件（按调用入口确认可达性）） |
| AND-1311 · 保留 | 本节点讲解通过核对 | 本节点讲解通过核对 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:99` |
| AND-1312 · 保留 | 本节点还需补讲 | 本节点还需补讲 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:99` |
| AND-1313 · 保留 | 本节点证据不足 | 本节点证据不足 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:99` |
| AND-1314 · 保留 | ${when(criterion.kind) { "concept" -&gt; "概念"; "reasoning" -&gt; "原因"; else -&gt; "新情境" }} · ${if(criterion.supported) "已有讲解依据" else "仍需补充"} | ${when(criterion.kind) { "concept" -&gt; "概念"; "reasoning" -&gt; "原因"; else -&gt; "新情境" }} · ${if(criterion.supported) "已有讲解依据" else "仍需补充"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:102` |
| AND-1315 · 改写 | 星芽正在理解你的讲解… | 重明正在理解你的讲解… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:112` |
| AND-1316 · 保留 | 取消本次等待 | 取消本次等待 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:114` |
| AND-1317 · 保留 | 把疑点讲得更清楚 | 把疑点讲得更清楚 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:117` |
| AND-1318 · 改写 | 先检查星芽的复述，再教新情境 | 先检查重明的复述，再教新情境 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:117` |
| AND-1319 · 改写 | 用自己的话，讲给星芽听 | 用自己的话，讲给重明听 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:117` |
| AND-1320 · 改写 | 回应星芽的问题，补上原因或例子 | 回应重明的问题，补上原因或例子 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:118` |
| AND-1321 · 保留 | 指出复述中的问题，解释新情境 | 指出复述中的问题，解释新情境 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:118` |
| AND-1322 · 保留 | 是什么、为什么，以及一个例子 | 是什么、为什么，以及一个例子 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:118` |
| AND-1323 · 保留 | 这段讲解参考了讲义或文件 | 这段讲解参考了讲义或文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:122` |
| AND-1324 · 保留 | 把这段讲清楚 | 把这段讲清楚 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:124` |
| AND-1325 · 保留 | 回看讲解与疑点，再决定下一步。 | 回看讲解与疑点，再决定下一步。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:127` |
| AND-1326 · 保留 | 重新教一轮 | 重新教一轮 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:128` |
| AND-1327 · 保留 | 这份档案已记录 ${session.maxRounds} 轮，可以新建档案继续。 | 这份档案已记录 ${session.maxRounds} 轮，可以新建档案继续。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:129` |
| AND-1328 · 保留 | 新建教学档案 | 新建教学档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:131` |
| AND-1329 · 保留 | 本次教学讲义 | 本次教学讲义 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:134` |
| AND-1330 · 保留 | 查看原文 | 查看原文 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:142` |
| AND-1331 · 保留 | 继续讲解 | 继续讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:145` |
| AND-1332 · 保留 | 收起对应片段 | 收起对应片段 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:151` |
| AND-1333 · 保留 | 查看对应片段 | 查看对应片段 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:151` |
| AND-1334 · 保留 | 我的讲解 | 我的讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:153` |
| AND-1335 · 保留 | 本次讲义 | 本次讲义 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:153` |
| AND-1336 · 保留 | 本次知识点 | 本次知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:153` |
| AND-1337 · 保留 |  · 第 $it 页 |  · 第 $it 页 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:153` |
| AND-1338 · 保留 | 本次文件片段 | 本次文件片段 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:153` |
| AND-1339 · 保留 | 参考来源 | 参考来源 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:153` |
| AND-1340 · 保留 | 本轮暂未形成对应记录 | 本轮暂未形成对应记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackPanel.kt:160` |
| AND-1341 · 保留 | 等待已暂停，讲解仍保留。刷新可继续查看结果。 | 等待已暂停，讲解仍保留。刷新可继续查看结果。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:64` |
| AND-1342 · 保留 | 附件服务暂未读取，可刷新后再选文件 | 附件服务暂未读取，可刷新后再选文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:122` |
| AND-1343 · 保留 | 文件读取失败，讲解和已选附件仍保留，请重新选择 | 文件读取失败，讲解和已选附件仍保留，请重新选择 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:137` |
| AND-1344 · 保留 | 正在读取文件 | 正在读取文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:143` |
| AND-1345 · 保留 | 每次讲解最多选择 ${limits.maxAttachments} 份附件 | 每次讲解最多选择 ${limits.maxAttachments} 份附件 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:157` |
| AND-1346 · 保留 | 附件所属档案不一致 | 附件所属档案不一致 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:183` |
| AND-1347 · 保留 | 等待解析已暂停，可刷新查看结果，原文件与讲解保留 | 等待解析已暂停，可刷新查看结果，原文件与讲解保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:187` |
| AND-1348 · 保留 | 附件尚未完成，可重试，原文件与讲解保留 | 附件尚未完成，可重试，原文件与讲解保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:189` |
| AND-1349 · 保留 | 请移除这份未完成的附件后重新选择原文件 | 请移除这份未完成的附件后重新选择原文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:211` |
| AND-1350 · 保留 | 本次讲解的附件选段合计最多 $limit 字元，请减少选择 | 本次讲解的附件选段合计最多 $limit 字元，请减少选择 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:237` |
| AND-1351 · 保留 | 讲义已更新，这份档案保留供回看。请新建教学档案。 | 讲义已更新，这份档案保留供回看。请新建教学档案。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:310` |
| AND-1352 · 保留 | 教学档案已有更新，请查看最新内容后继续。讲解仍保留。 | 教学档案已有更新，请查看最新内容后继续。讲解仍保留。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:311` |
| AND-1353 · 保留 | 教学档案访问已失效，请检查登录。讲解仍保留。 | 教学档案访问已失效，请检查登录。讲解仍保留。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:312` |
| AND-1354 · 保留 | 请检查讲解内容 | 请检查讲解内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:313` |
| AND-1355 · 保留 | 请求暂未完成，讲解仍保留。请刷新后再试。 | 请求暂未完成，讲解仍保留。请刷新后再试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackViewModel.kt:314` |

### 可达二叉树示例与资料流程

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0116 · 保留 | 游客请求不得进入账号接口 | 游客请求不得进入账号接口 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionApi.kt:31` |
| AND-0117 · 保留 | 登录已失效，请重新登录 | 登录已失效，请重新登录 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionApi.kt:40`<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:88`（接口反馈与内置游客数据） |
| AND-0118 · 保留 | 远征服务暂不可用，请保留草稿后重试 | 远征服务暂不可用，请保留草稿后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionApi.kt:40` |
| AND-0119 · 保留 | 远征会话已结束 | 远征会话已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionJournal.kt:39`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionJournal.kt:47` |
| AND-0120 · 保留 | 存档版本不兼容，原文件已保留 | 存档版本不兼容，原文件已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionJournal.kt:61` |
| AND-0121 · 保留 | 原操作属于较早进度，已保留草稿，请核对当前远征 | 原操作属于较早进度，已保留草稿，请核对当前远征 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRecovery.kt:16` |
| AND-0122 · 保留 | 原操作的写入资格已过期，请保留副本并重新核对 | 原操作的写入资格已过期，请保留副本并重新核对 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRecovery.kt:20` |
| AND-0123 · 保留 | 信号天线 | 信号天线 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:12` |
| AND-0124 · 保留 | 广播推演记录 | 广播推演记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:12` |
| AND-0125 · 保留 | 星光档案柜 | 星光档案柜 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:13` |
| AND-0126 · 保留 | 学习档案展示 | 学习档案展示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:13` |
| AND-0127 · 保留 | 小型观测台 | 小型观测台 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:14` |
| AND-0128 · 保留 | 课程航线展示 | 课程航线展示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:14` |
| AND-0129 · 保留 | 树节点数量或编号无效 | 树节点数量或编号无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:23` |
| AND-0130 · 保留 | 树包含缺失节点、环或共享孩子 | 树包含缺失节点、环或共享孩子 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:25` |
| AND-0131 · 保留 | 树有未连接节点 | 树有未连接节点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:28` |
| AND-0132 · 保留 | 请用至少12字、最多4000字解释自己的理解 | 请用至少12字、最多4000字解释自己的理解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:50` |
| AND-0133 · 保留 | 自评条目无效 | 自评条目无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:51` |
| AND-0134 · 保留 | 解释已保存，请对照条目自查。 | 解释已保存，请对照条目自查。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:52` |
| AND-0135 · 保留 | 请提交节点编号列表 | 请提交节点编号列表 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:54` |
| AND-0136 · 保留 | 节点编号重复或不存在，请检查输入方式 | 节点编号重复或不存在，请检查输入方式 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:55` |
| AND-0137 · 保留 | 请先选择数据结构或二叉搜索树判断 | 请先选择数据结构或二叉搜索树判断 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:57` |
| AND-0138 · 保留 | 操作步骤无效 | 操作步骤无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:62` |
| AND-0139 · 保留 | 作答符合规则，请记录下一步。 | 作答符合规则，请记录下一步。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:74` |
| AND-0140 · 保留 | 请检查容器顺序或全局边界后重试。 | 请检查容器顺序或全局边界后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:75` |
| AND-0141 · 保留 | 第${stepDeviation!! + 1}次容器操作偏离规则；先检查压入孩子的顺序。 | 第${stepDeviation!! + 1}次容器操作偏离规则；先检查压入孩子的顺序。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:76` |
| AND-0142 · 保留 | 从第${(deviation ?: 0) + 1}个位置起与规则推演不一致；可对照顺序继续练习。 | 从第${(deviation ?: 0) + 1}个位置起与规则推演不一致；可对照顺序继续练习。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:77` |
| AND-0143 · 保留 | 学习目标不存在 | 学习目标不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:81` |
| AND-0144 · 保留 | 任务或模式无效 | 任务或模式无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:82` |
| AND-0145 · 保留 | 回访尚未到期；可以继续普通训练 | 回访尚未到期；可以继续普通训练 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:84` |
| AND-0146 · 保留 | 暂无新变式，请选择常规练习 | 暂无新变式，请选择常规练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:92` |
| AND-0147 · 保留 | 关卡内容版本已变化，请保留草稿并重新开始 | 关卡内容版本已变化，请保留草稿并重新开始 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:103` |
| AND-0148 · 保留 | 本次远征已结束或内容已变化 | 本次远征已结束或内容已变化 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:104` |
| AND-0149 · 保留 | 关卡题目不存在 | 关卡题目不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:106` |
| AND-0150 · 保留 | 已经暂停 | 已经暂停 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:110` |
| AND-0151 · 保留 | 当前未暂停 | 当前未暂停 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:111` |
| AND-0152 · 保留 | 请先恢复远征 | 请先恢复远征 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:113` |
| AND-0153 · 保留 | 本题反馈已确认 | 本题反馈已确认 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:115`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:117` |
| AND-0154 · 保留 | 请提交实际作答 | 请提交实际作答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:118` |
| AND-0155 · 保留 | 请先作答并阅读反馈 | 请先作答并阅读反馈 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:126` |
| AND-0156 · 保留 | 请记录下一步学习安排 | 请记录下一步学习安排 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:127` |
| AND-0157 · 保留 | 回访周期已在另一轮完成或尚未到期，请刷新 | 回访周期已在另一轮完成或尚未到期，请刷新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:128` |
| AND-0158 · 保留 | 回访周期或时间已变化 | 回访周期或时间已变化 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:132` |
| AND-0159 · 保留 | 实际作答、阅读反馈并记录下一步 | 实际作答、阅读反馈并记录下一步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:137` |
| AND-0160 · 保留 | 到期且通过人工审核新变式的延迟验证 | 到期且通过人工审核新变式的延迟验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:138` |
| AND-0161 · 保留 | 通过人工审核新变式的首次独立验证 | 通过人工审核新变式的首次独立验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:138` |
| AND-0162 · 保留 | 请先完成当前作答与反馈 | 请先完成当前作答与反馈 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:148` |
| AND-0163 · 保留 | 不支持的学习操作 | 不支持的学习操作 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:149` |
| AND-0164 · 保留 | 装饰不存在 | 装饰不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:170` |
| AND-0165 · 保留 | 操作无效 | 操作无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:172` |
| AND-0166 · 保留 | 结晶不足，仍可继续所有学习功能 | 结晶不足，仍可继续所有学习功能 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:174` |
| AND-0167 · 保留 | 尚未拥有此装饰 | 尚未拥有此装饰 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:177` |
| AND-0168 · 保留 | 自述标题需为2至180字 | 自述标题需为2至180字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:181` |
| AND-0169 · 保留 | 自述说明最多2000字 | 自述说明最多2000字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:182` |
| AND-0170 · 保留 | 自述学习时长须为1至1440分钟 | 自述学习时长须为1至1440分钟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionRules.kt:183` |
| AND-0171 · 保留 | 排程失败，预览已保留 | 排程失败，预览已保留 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:36` |
| AND-0172 · 保留 | 学习安排 · 3 × 25分钟 | 学习安排 · 3 × 25分钟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:37` |
| AND-0173 · 保留 | 规则排程 | 规则排程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:39` |
| AND-0174 · 保留 | 开始日期 YYYY-MM-DD | 开始日期 YYYY-MM-DD | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:40` |
| AND-0175 · 保留 | 截止 / 考试日期 | 截止 / 考试日期 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:41` |
| AND-0176 · 保留 | 每天最多学习分钟（10–240） | 每天最多学习分钟（10–240） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:42` |
| AND-0177 · 保留 | 可用开始时间 HH:MM | 可用开始时间 HH:MM | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:43` |
| AND-0178 · 保留 | 可用结束时间 HH:MM | 可用结束时间 HH:MM | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:44` |
| AND-0179 · 保留 | 休息开始（可留空） | 休息开始（可留空） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:45` |
| AND-0180 · 保留 | 休息结束（可留空） | 休息结束（可留空） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:46` |
| AND-0181 · 保留 | 排除日期，逗号分隔 | 排除日期，逗号分隔 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:47` |
| AND-0182 · 保留 | 预览安排 | 预览安排 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:53` |
| AND-0183 · 保留 | 新增 ${plan.diff.added} 项；保留现有 ${plan.diff.retainedExisting} 项；修改 ${plan.diff.changed}，删除 ${plan.diff.deleted}。 | 新增 ${plan.diff.added} 项；保留现有 ${plan.diff.retainedExisting} 项；修改 ${plan.diff.changed}，删除 ${plan.diff.deleted}。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:56` |
| AND-0184 · 保留 | ${task.date} ${task.startTime} · ${task.minutes}分钟\n${task.title} | ${task.date} ${task.startTime} · ${task.minutes}分钟\n${task.title} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:57` |
| AND-0185 · 保留 | 未排入：${task.title} — ${task.reason} | 未排入：${task.title} — ${task.reason} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:58` |
| AND-0186 · 保留 | 添加任务 | 添加任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:60`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:144`（当前主流程页面或状态） |
| AND-0187 · 保留 | 已添加 ${it.added} 项任务 | 已添加 ${it.added} 项任务 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:62` |
| AND-0188 · 保留 | 关闭 | 关闭 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionSchedule.kt:64`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:200`<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:143`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:171`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:292`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:139`（当前主流程页面或状态） |
| AND-0189 · 改写 | 课灵 | 太微游 | 品牌图像替代文本<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:34`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:60`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:110`（当前主流程页面或状态） |
| AND-0190 · 改写 | 问星芽 | 问重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:35`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:277`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetQuestionCard.kt:72`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:93`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:173`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:34`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:153`（当前主流程页面或状态） |
| AND-0191 · 保留 | 刷新 | 刷新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:36`<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:52`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:64`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:72`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:111`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:68`（当前主流程页面或状态） |
| AND-0192 · 保留 | 星图 | 星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:41`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:654`（当前主入口与导航）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:62`（当前主流程与共用状态） |
| AND-0193 · 改写 | 基地 | 栖居 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:41`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:655`（当前主入口与导航） |
| AND-0194 · 改写 | 我的 | 行迹 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:41`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:656`（当前主入口与导航）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1026`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1919`（旧本地空间可达页面） |
| AND-0195 · 改写 | 远航 | 远游 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:41`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:653`（当前主入口与导航） |
| AND-0196 · 保留 | 本次作答已保留 | 本次作答已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:46` |
| AND-0197 · 保留 | 离线草稿已保留，待同步 | 离线草稿已保留，待同步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:46` |
| AND-0198 · 保留 | 重试 | 重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:47`<br>`apps/android/app/src/main/java/com/keling/app/learning/LearningPanels.kt:57`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:64`（当前主流程页面或状态） |
| AND-0199 · 保留 | ${state.saved.pending.size} 项操作待同步 | ${state.saved.pending.size} 项操作待同步 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:50` |
| AND-0200 · 保留 | 重试同步 | 重试同步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:51`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:454`（当前主入口与导航） |
| AND-0201 · 保留 | 保留副本并刷新 | 保留副本并刷新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:52` |
| AND-0202 · 保留 | 进度冲突 · 原草稿已保留 | 进度冲突 · 原草稿已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:55` |
| AND-0203 · 保留 | 保留副本并采用远端 | 保留副本并采用远端 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:56` |
| AND-0204 · 保留 | 接管本次远征 | 接管本次远征 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:57` |
| AND-0205 · 保留 | 规则练习 · 待人工审核 | 规则练习 · 待人工审核 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:59` |
| AND-0206 · 保留 | ${it.name} · 切换示例 | ${it.name} · 切换示例 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:60` |
| AND-0207 · 保留 | 二叉树示例 | 二叉树示例 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:60`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:233`（当前主流程与共用状态） |
| AND-0208 · 保留 | 今天，从一个目标开始 | 今天，从一个目标开始 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:68` |
| AND-0209 · 保留 | 重启通信站 | 重启通信站 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:68` |
| AND-0210 · 保留 | 二叉树 · 队列、栈与全局边界 | 二叉树 · 队列、栈与全局边界 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:69` |
| AND-0211 · 保留 | 10–25分钟 | 10–25分钟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:70` |
| AND-0212 · 保留 | 通信站远征场景 | 通信站远征场景 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:73` |
| AND-0213 · 保留 | 可用时间 | 可用时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:74` |
| AND-0214 · 保留 | ${minutes}分钟 | ${minutes}分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:75` |
| AND-0215 · 改写 | 教星芽 | 教重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:76`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:106`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:23`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/teachback/TeachbackModels.kt:38`（当前主流程与共用状态） |
| AND-0216 · 保留 | 开始综合试炼 | 开始综合试炼 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:76` |
| AND-0217 · 保留 | 开始远征 | 开始远征 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:76` |
| AND-0218 · 保留 | 继续上一次探索 | 继续上一次探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:80` |
| AND-0219 · 保留 | 安排学习时间 | 安排学习时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:83` |
| AND-0220 · 改写 | 任务与专注 | 任务与计时 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:85`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:117`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:138`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:194`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:354`（旧本地空间可达页面） |
| AND-0221 · 保留 | 调整学习计划 | 调整学习计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:86` |
| AND-0222 · 保留 | 回访：${objectiveTitle(state, objective.objectiveKey)} | 回访：${objectiveTitle(state, objective.objectiveKey)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:90` |
| AND-0223 · 保留 | ${objective.review!!.dueAt} 起可回访 | ${objective.review!!.dueAt} 起可回访 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:91` |
| AND-0224 · 保留 | 开始回访练习 | 开始回访练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:92` |
| AND-0225 · 保留 | 知识星图 | 知识星图 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:98` |
| AND-0226 · 保留 | ${state.chapter?.title ?: "二叉树区域"} · 学习目标 | ${state.chapter?.title ?: "二叉树区域"} · 学习目标 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:99` |
| AND-0227 · 保留 | 开始练习 | 开始练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:105` |
| AND-0228 · 保留 | 变式练习 | 变式练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:107` |
| AND-0229 · 保留 | 综合试炼 | 综合试炼 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:110` |
| AND-0230 · 保留 | 管理课程 | 管理课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:111` |
| AND-0231 · 改写 | 笔记 | 航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:112`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:114`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:117`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:138`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:235`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:124`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1035`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1928`（旧本地空间可达页面） |
| AND-0232 · 保留 | 课程资料 | 课程资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:113`<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:68`<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:68`<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:82`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:234`（当前主流程与共用状态） |
| AND-0233 · 保留 | 原创教材片段 · 版本 ${state.chapter?.version} | 原创教材片段 · 版本 ${state.chapter?.version} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:117` |
| AND-0234 · 改写 | 基地场景与一号建设位 | 栖居场景与一号建设位 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:125` |
| AND-0235 · 改写 | 基地1号建设位 · ${it.name} | 栖居1号建设位 · ${it.name} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:129` |
| AND-0236 · 改写 | 基地1号建设位 · 未装备 | 栖居1号建设位 · 未装备 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:129` |
| AND-0237 · 保留 | 结晶 ${account?.crystals ?: 0} · Lv.${account?.level ?: 1} · 当前经验 ${account?.exp ?: 0} | 结晶 ${account?.crystals ?: 0} · Lv.${account?.level ?: 1} · 当前经验 ${account?.exp ?: 0} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:130` |
| AND-0238 · 保留 | 已拥有 · 装备 | 已拥有 · 装备 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:136` |
| AND-0239 · 保留 | ${decoration.price} 结晶 · 购买 | ${decoration.price} 结晶 · 购买 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:136` |
| AND-0240 · 改写 | 星芽学习档案 | 重明学习档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:138` |
| AND-0241 · 保留 | 暂无档案 | 暂无档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:140` |
| AND-0242 · 保留 | 自述解释 · ${memory.confirmedAt} | 自述解释 · ${memory.confirmedAt} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:142` |
| AND-0243 · 保留 | 编辑解释 | 编辑解释 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:143`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:192` |
| AND-0244 · 保留 | 删除档案 | 删除档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:143` |
| AND-0245 · 保留 | 学习偏好 | 学习偏好 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:148` |
| AND-0246 · 保留 | 远征叙事 | 远征叙事 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:149` |
| AND-0247 · 保留 | 减少动效 | 减少动效 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:150` |
| AND-0248 · 保留 | 线下学习记录 | 线下学习记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:153` |
| AND-0249 · 保留 | 关联：${course.name} | 关联：${course.name} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:154` |
| AND-0250 · 保留 | 不关联课程 | 不关联课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:154`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:263`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:265`（当前主流程页面或状态） |
| AND-0251 · 保留 | 学习内容（2–180字） | 学习内容（2–180字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:155` |
| AND-0252 · 保留 | 学习分钟（1–1440） | 学习分钟（1–1440） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:156` |
| AND-0254 · 保留 | 保存记录 | 保存记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:158` |
| AND-0255 · 保留 | ${it.createdAt} · ${it.durationMinutes}分钟 · ${it.notes} | ${it.createdAt} · ${it.durationMinutes}分钟 · ${it.notes} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:159` |
| AND-0256 · 保留 | 更早记录 | 更早记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:160` |
| AND-0257 · 保留 | 成长记录 | 成长记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:163` |
| AND-0258 · 保留 | Lv.${state.saved.account?.level ?: 1} · ${state.saved.account?.exp ?: 0} XP · ${state.saved.account?.crystals ?: 0} 结晶 | Lv.${state.saved.account?.level ?: 1} · ${state.saved.account?.exp ?: 0} XP · ${state.saved.account?.crystals ?: 0} 结晶 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:164` |
| AND-0259 · 保留 | 历史记录：Lv.${it.level}，${it.exp} XP，${it.crystals} 结晶，能量 ${it.energy}（只读） | 历史记录：Lv.${it.level}，${it.exp} XP，${it.crystals} 结晶，能量 ${it.energy}（只读） | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:165` |
| AND-0260 · 保留 | 草稿存于本机 · 提交后同步 | 草稿存于本机 · 提交后同步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:166` |
| AND-0261 · 保留 | ${objectiveTitle(state, objective.objectiveKey)}：${evidenceLabel(objective.state)} · ${objective.evidenceIds.size} 条依据 | ${objectiveTitle(state, objective.objectiveKey)}：${evidenceLabel(objective.state)} · ${objective.evidenceIds.size} 条依据 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:168` |
| AND-0262 · 保留 | ${if (evidence.judgment == "SELF_REPORTED") "自评" else "规则判定"} · ${if (evidence.strict) "严格验证" else "练习记录"} | ${if (evidence.judgment == "SELF_REPORTED") "自评" else "规则判定"} · ${if (evidence.strict) "严格验证" else "练习记录"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:171` |
| AND-0263 · 保留 | 题目 v${evidence.exerciseVersion} · ${evidence.at} | 题目 v${evidence.exerciseVersion} · ${evidence.at} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:172` |
| AND-0264 · 保留 | 第${(source.paragraphIndex ?: 0) + 1}段 · 字元${source.startUtf16}–${source.endUtf16} | 第${(source.paragraphIndex ?: 0) + 1}段 · 字元${source.startUtf16}–${source.endUtf16} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:173` |
| AND-0265 · 保留 | 查看作答 | 查看作答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:174` |
| AND-0266 · 保留 | 学习记录 | 学习记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:176` |
| AND-0267 · 保留 | ${objectiveTitle(state, record.run.objectiveKey)} · ${record.run.attempts.size} 次作答 · ${statusLabel(record.run.status)} | ${objectiveTitle(state, record.run.objectiveKey)} · ${record.run.attempts.size} 次作答 · ${statusLabel(record.run.status)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:178` |
| AND-0268 · 保留 | 练习副本（${state.saved.preservedDrafts.size}） | 练习副本（${state.saved.preservedDrafts.size}） | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:181` |
| AND-0269 · 保留 | 访问顺序 | 访问顺序 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:185` |
| AND-0270 · 保留 | 尚未访问 | 尚未访问 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:185`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:256` |
| AND-0271 · 保留 | 操作副本 | 操作副本 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:188` |
| AND-0272 · 保留 | 已保存操作\n${operation.memory?.text ?: operation.selfReport?.let { it.title + "\n" + it.notes } ?: operation.action?.answer?.explanation.orEmpty()} | 已保存操作\n${operation.memory?.text ?: operation.selfReport?.let { it.title + "\n" + it.notes } ?: operation.action?.answer?.explanation.orEmpty()} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:188` |
| AND-0273 · 保留 | 我的解释 | 我的解释 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:192` |
| AND-0274 · 保留 | 确认修订 | 确认修订 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:192` |
| AND-0275 · 保留 | 取消 | 取消 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:192`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:193`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:201`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:202`<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:144`<br>`apps/android/app/src/main/java/com/keling/app/graph/CloudGraphScreen.kt:94`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:368`（当前主入口与导航）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2100`（历史函数候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3453`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:889`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:197`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/PlanetPicker.kt:80`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:160`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:174`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:131`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:275`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:278`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:293`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:140`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:788`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:643`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:798`（旧本地空间可达页面） |
| AND-0276 · 保留 | 删除这条伙伴档案？ | 删除这条伙伴档案？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:193` |
| AND-0277 · 保留 | 删除此档案，历史作答保留。 | 删除此档案，历史作答保留。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:193` |
| AND-0278 · 保留 | 确认删除 | 确认删除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:193` |
| AND-0279 · 保留 | 二叉树示例与历史练习 | 二叉树示例与历史练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:195` |
| AND-0280 · 保留 | 示例名称 | 示例名称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:198` |
| AND-0281 · 保留 | 创建二叉树示例 | 创建二叉树示例 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:200` |
| AND-0282 · 保留 | 由本设备接管？ | 由本设备接管？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:201` |
| AND-0283 · 保留 | 接管后仅本设备可编辑，其他设备草稿保留。 | 接管后仅本设备可编辑，其他设备草稿保留。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:201` |
| AND-0284 · 保留 | 接管 | 接管 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:201`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:223` |
| AND-0285 · 保留 | 保留副本并采用远端？ | 保留副本并采用远端？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:202` |
| AND-0286 · 保留 | 保存当前草稿副本，并载入云端进度。 | 保存当前草稿副本，并载入云端进度。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:202` |
| AND-0287 · 保留 | 确认载入 | 确认载入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:202` |
| AND-0288 · 保留 | 结束这次远征？ | 结束这次远征？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:208` |
| AND-0289 · 保留 | 结束后保留已提交记录，当前题不结算。 | 结束后保留已提交记录，当前题不结算。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:208` |
| AND-0290 · 保留 | 确认结束 | 确认结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:208`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3108`（旧本地空间可达页面及其辅助） |
| AND-0291 · 保留 | 继续学习 | 继续学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:208`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:215`（当前主流程页面或状态） |
| AND-0292 · 保留 | ${statusLabel(run.status)} · 题 ${run.exerciseIndex + 1}/${run.exerciseIds.size} | ${statusLabel(run.status)} · 题 ${run.exerciseIndex + 1}/${run.exerciseIds.size} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:219` |
| AND-0293 · 保留 | 活动设备：${if (run.writerDeviceId == state.saved.deviceId) "本设备" else "其他设备"} | 活动设备：${if (run.writerDeviceId == state.saved.deviceId) "本设备" else "其他设备"} | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:222` |
| AND-0294 · 保留 | 在此继续 | 在此继续 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:223` |
| AND-0295 · 保留 | 节点表 | 节点表 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:224` |
| AND-0296 · 保留 | ${node.id} = ${node.value}　左 ${node.left ?: "空"}　右 ${node.right ?: "空"} | ${node.id} = ${node.value}　左 ${node.left ?: "空"}　右 ${node.right ?: "空"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:225` |
| AND-0297 · 保留 | 用自己的话解释（12–4000字） | 用自己的话解释（12–4000字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:227` |
| AND-0298 · 保留 | 自查 | 自查 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:228` |
| AND-0299 · 保留 | 符合BST | 符合BST | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:234` |
| AND-0300 · 保留 | 有越界节点 | 有越界节点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:235` |
| AND-0301 · 保留 | 选择违反任一祖先边界的节点： | 选择违反任一祖先边界的节点： | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:236` |
| AND-0302 · 保留 | 队列 · 先进先出 | 队列 · 先进先出 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:239` |
| AND-0303 · 保留 | 栈 · 后进先出 | 栈 · 后进先出 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:240` |
| AND-0304 · 保留 | 切换到容器操作 | 切换到容器操作 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:241` |
| AND-0305 · 保留 | 直接输入顺序 | 直接输入顺序 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:241` |
| AND-0306 · 保留 | 访问编号，逗号分隔，例如 A,B,C | 访问编号，逗号分隔，例如 A,B,C | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:245` |
| AND-0307 · 保留 | 容器：${draft.container.joinToString(" · ").ifBlank { "空" }} | 容器：${draft.container.joinToString(" · ").ifBlank { "空" }} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:247` |
| AND-0308 · 保留 | 放入${node.id} | 放入${node.id} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:249` |
| AND-0309 · 保留 | ${if (draft.answer.structure == "QUEUE") "取队首" else "弹栈顶"}并访问 | ${if (draft.answer.structure == "QUEUE") "取队首" else "弹栈顶"}并访问 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:254` |
| AND-0310 · 保留 | 访问结果 | 访问结果 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:256` |
| AND-0311 · 保留 | 步骤回放 | 步骤回放 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:257` |
| AND-0312 · 保留 | ${i + 1}. ${if (step.type == "PUSH") "放入" else "取出"}${step.nodeId} · 容器 ${step.container.joinToString(",").ifBlank { "空" }} | ${i + 1}. ${if (step.type == "PUSH") "放入" else "取出"}${step.nodeId} · 容器 ${step.container.joinToString(",").ifBlank { "空" }} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:257` |
| AND-0313 · 保留 | 清空重做 | 清空重做 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:258` |
| AND-0314 · 保留 | 提交答案 | 提交答案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:261` |
| AND-0315 · 保留 | 查看提示 | 查看提示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:262` |
| AND-0316 · 保留 | 提示：$it | 提示：$it | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:263` |
| AND-0317 · 保留 | 自评反馈 | 自评反馈 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:266` |
| AND-0318 · 保留 | 规则判定 · 正确 | 规则判定 · 正确 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:266` |
| AND-0319 · 保留 | 规则判定 · 待修正 | 规则判定 · 待修正 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:266` |
| AND-0320 · 保留 | 规则推演 | 规则推演 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:267` |
| AND-0321 · 保留 | 无越界节点 | 无越界节点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:267` |
| AND-0322 · 保留 | 下一步（至少2字） | 下一步（至少2字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:271` |
| AND-0323 · 改写 | 保存到星芽档案 | 保存到重明档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:272` |
| AND-0324 · 保留 | 保存下一步 | 保存下一步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:273` |
| AND-0325 · 保留 | 继续下一个目标 | 继续下一个目标 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:275` |
| AND-0326 · 保留 | 依据：${state.chapter?.materialTitle}，第${exercise.sourceParagraph + 1}段\n${state.chapter?.materialParagraphs?.getOrNull(exercise.sourceParagraph).orEmpty()} | 依据：${state.chapter?.materialTitle}，第${exercise.sourceParagraph + 1}段\n${state.chapter?.materialParagraphs?.getOrNull(exercise.sourceParagraph).orEmpty()} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:276` |
| AND-0327 · 保留 | 我正在做《${exercise.title}》。题目：${exercise.prompt}\n资料：${state.chapter?.materialParagraphs?.getOrNull(exercise.sourceParagraph)}\n我的作答：${draft.answer.explanation ?: draft.answer.order.orEmpty().joinToString(",")}。请给一个最小必要提示，不替我宣称已掌握。 | 我正在做《${exercise.title}》。题目：${exercise.prompt}\n资料：${state.chapter?.materialParagraphs?.getOrNull(exercise.sourceParagraph)}\n我的作答：${draft.answer.explanation ?: draft.answer.order.orEmpty().joinToString(",")}。请给一个最小必要提示，不替我宣称已掌握。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:277` |
| AND-0328 · 保留 | 恢复远征 | 恢复远征 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:278` |
| AND-0329 · 保留 | 暂停 | 暂停 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:278` |
| AND-0330 · 保留 | 结束远征 | 结束远征 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:279` |
| AND-0331 · 改写 | 返回远航 | 返回远游 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:280` |
| AND-0332 · 保留 | 保存草稿并返回 | 保存草稿并返回 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:280` |
| AND-0333 · 保留 | 进行中 | 进行中 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:285`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1330`（历史函数候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:95`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:34`（当前主流程页面或状态） |
| AND-0334 · 保留 | 已暂停 | 已暂停 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:285` |
| AND-0335 · 保留 | 待确认反馈 | 待确认反馈 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:285` |
| AND-0336 · 保留 | 已结算 | 已结算 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:285` |
| AND-0337 · 保留 | 已取消 | 已取消 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:285` |
| AND-0338 · 保留 | 资料已变化 | 资料已变化 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:285` |
| AND-0339 · 保留 | 已尝试 | 已尝试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:286` |
| AND-0340 · 保留 | 有独立证据 | 有独立证据 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:286` |
| AND-0341 · 保留 | 有延迟证据 | 有延迟证据 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:286` |
| AND-0342 · 保留 | 待探索 | 待探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:286` |
| AND-0343 · 保留 | ${seconds / 60}分${seconds % 60}秒 | ${seconds / 60}分${seconds % 60}秒 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:295` |
| AND-0344 · 保留 | 本次用时（估算） ${duration(timing.elapsedMs + delta)} · 已暂停 ${duration(timing.pausedMs + if (run.status == "PAUSED") delta else 0L)} | 本次用时（估算） ${duration(timing.elapsedMs + delta)} · 已暂停 ${duration(timing.pausedMs + if (run.status == "PAUSED") delta else 0L)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:296` |
| AND-0345 · 保留 | 本次远征会话已结束 | 本次远征会话已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:41` |
| AND-0346 · 保留 | 无法打开远征存档，原文件已保留 | 无法打开远征存档，原文件已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:52` |
| AND-0347 · 保留 | ${e.message ?: "连接失败"}；草稿与待同步操作已保留 | ${e.message ?: "连接失败"}；草稿与待同步操作已保留 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:64` |
| AND-0348 · 保留 | 请选择二叉树示例课程 | 请选择二叉树示例课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:80`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:95` |
| AND-0349 · 保留 | 请填写课程名称 | 请填写课程名称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:97` |
| AND-0350 · 保留 | 课程返回为空 | 课程返回为空 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:98` |
| AND-0351 · 保留 | 课程已创建 | 课程已创建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:99`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/AgentViewModel.kt:62`（当前主流程页面或状态） |
| AND-0352 · 保留 | 请先处理待同步操作 | 请先处理待同步操作 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:105`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:146`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:153`<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:159` |
| AND-0353 · 保留 | 请先选择课程 | 请先选择课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:106`<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:85` |
| AND-0354 · 保留 | 草稿尚未写入本机：${e.message} | 草稿尚未写入本机：${e.message} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:122` |
| AND-0355 · 保留 | 已有操作待同步，请先重试或处理冲突 | 已有操作待同步，请先重试或处理冲突 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:126` |
| AND-0356 · 保留 | 草稿版本已过期，请保存副本并载入最新进度。 | 草稿版本已过期，请保存副本并载入最新进度。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:130` |
| AND-0357 · 保留 | 先处理待同步操作，之后才可记录求助 | 先处理待同步操作，之后才可记录求助 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:138` |
| AND-0358 · 保留 | 已接管，原草稿已保留 | 已接管，原草稿已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:178` |
| AND-0359 · 保留 | 已在本设备接续 | 已在本设备接续 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:180` |
| AND-0360 · 保留 | 已保存副本并载入云端进度 | 已保存副本并载入云端进度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:200` |
| AND-0361 · 保留 | 副本已保留，请刷新核对待同步操作 | 副本已保留，请刷新核对待同步操作 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:204` |
| AND-0362 · 保留 | 学习记录已结算：${receipt.rewardGrants.sumOf { g -&gt; g.exp }} XP · ${receipt.rewardGrants.sumOf { g -&gt; g.crystals }} 结晶 | 学习记录已结算：${receipt.rewardGrants.sumOf { g -&gt; g.exp }} XP · ${receipt.rewardGrants.sumOf { g -&gt; g.crystals }} 结晶 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:235` |
| AND-0363 · 保留 | 操作已保存 | 操作已保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:235` |
| AND-0364 · 保留 | 档案已更新 | 档案已更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:242` |
| AND-0365 · 保留 | 此记录已保存 | 此记录已保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:249` |
| AND-0366 · 保留 | 记录已保存 · ${result.rewardGrants.sumOf { g -&gt; g.exp }} XP | 记录已保存 · ${result.rewardGrants.sumOf { g -&gt; g.exp }} XP | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:249` |
| AND-0367 · 改写 | 基地装饰已更新 | 栖居装饰已更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:254` |
| AND-0368 · 保留 | 不支持的本机操作版本，原队列已保留 | 不支持的本机操作版本，原队列已保留 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionViewModel.kt:256` |
| AND-0369 · 保留 | 本次游客远征已结束 | 本次游客远征已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:21` |
| AND-0370 · 保留 | 课程不存在或已归档 | 课程不存在或已归档 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:22` |
| AND-0371 · 保留 | 远征不存在 | 远征不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:25` |
| AND-0372 · 保留 | 操作编号已用于其他内容，请保留草稿后重试 | 操作编号已用于其他内容，请保留草稿后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:28` |
| AND-0373 · 保留 | 远征已存在，请查看当前进度并主动接续 | 远征已存在，请查看当前进度并主动接续 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:47` |
| AND-0374 · 保留 | 远征已有新进度，原作答已保留 | 远征已有新进度，原作答已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:66` |
| AND-0375 · 保留 | 操作资格已失效，请明确接续后重试 | 操作资格已失效，请明确接续后重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:67` |
| AND-0376 · 保留 | 无效的接续操作 | 无效的接续操作 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:77` |
| AND-0377 · 保留 | 旧接续操作已被后续操作替代 | 旧接续操作已被后续操作替代 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:87` |
| AND-0378 · 保留 | 远征版本变化，请先读取新进度 | 远征版本变化，请先读取新进度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:90` |
| AND-0379 · 保留 | 本次远征已结束或内容失效 | 本次远征已结束或内容失效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:91` |
| AND-0380 · 保留 | 操作资格已失效 | 操作资格已失效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:92` |
| AND-0381 · 保留 | 另一设备正在操作，可查看或明确接管 | 另一设备正在操作，可查看或明确接管 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:97` |
| AND-0382 · 改写 | 基地已有新状态，请刷新后选择 | 栖居已有新状态，请刷新后选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:105` |
| AND-0383 · 改写 | 确定性基地装饰购买 | 确定性栖居装饰购买 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:108` |
| AND-0384 · 保留 | 学习档案不存在 | 学习档案不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:119` |
| AND-0385 · 保留 | 学习档案已变化，请保留原文后重新读取 | 学习档案已变化，请保留原文后重新读取 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:120` |
| AND-0386 · 保留 | 伙伴档案不存在 | 伙伴档案不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:122` |
| AND-0387 · 保留 | 修改内容无效 | 修改内容无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:124` |
| AND-0388 · 保留 | 记录游标不存在 | 记录游标不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:133` |
| AND-0389 · 保留 | 线下学习自述；不代表独立知识验证 | 线下学习自述；不代表独立知识验证 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/GuestExpedition.kt:145` |
| AND-0390 · 保留 | 手动输入 | 手动输入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:16`<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:35` |
| AND-0391 · 保留 | AI建议需要核查，不改变奖励和知识状态。 | AI建议需要核查，不改变奖励和知识状态。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:27` |
| AND-0392 · 保留 | 本次资料空间已结束 | 本次资料空间已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:34` |
| AND-0393 · 保留 | 资料不存在 | 资料不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:36` |
| AND-0394 · 保留 | 操作编号已用于其他资料 | 操作编号已用于其他资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:39` |
| AND-0395 · 保留 | 资料已变化，请保留原文后重新读取 | 资料已变化，请保留原文后重新读取 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:40` |
| AND-0396 · 保留 | 选定资料已变化 | 选定资料已变化 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:48` |
| AND-0397 · 保留 | 原文提取 · 待确认 | 原文提取 · 待确认 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:53` |
| AND-0398 · 保留 | 操作编号内容已变化 | 操作编号内容已变化 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:57` |
| AND-0399 · 保留 | 请检查候选标题和内容后再确认 | 请检查候选标题和内容后再确认 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:58` |
| AND-0400 · 保留 | 候选引用已变化 | 候选引用已变化 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:61` |
| AND-0401 · 保留 | \n来源：${candidate.source.title} · 本次资料 ${candidate.source.materialVersionId} 第${(candidate.source.paragraphIndex ?: 0) + 1}段 | \n来源：${candidate.source.title} · 本次资料 ${candidate.source.materialVersionId} 第${(candidate.source.paragraphIndex ?: 0) + 1}段 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:62` |
| AND-0402 · 保留 | 游客不能访问账号资料接口 | 游客不能访问账号资料接口 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:71` |
| AND-0403 · 保留 | 资料服务暂不可用，请保留输入后重试 | 资料服务暂不可用，请保留输入后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:79` |
| AND-0404 · 保留 | 请选择有文字片段的资料 | 请选择有文字片段的资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:102` |
| AND-0405 · 保留 | 请先完成资料问答 | 请先完成资料问答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:129` |
| AND-0406 · 保留 | 回答缺少可核查的来源，请重新提问 | 回答缺少可核查的来源，请重新提问 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:131` |
| AND-0407 · 保留 | 引用资料已变化，请重新提问后保存 | 引用资料已变化，请重新提问后保存 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:136` |
| AND-0408 · 保留 | 回答的引用片段已变化，请重新提问后保存 | 回答的引用片段已变化，请重新提问后保存 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:143` |
| AND-0409 · 保留 | 问题： | 问题： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:146` |
| AND-0410 · 保留 | \n\nAI 建议（需核查）：\n | \n\nAI 建议（需核查）：\n | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:146` |
| AND-0411 · 保留 | \n\n模型： | \n\n模型： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:147` |
| AND-0412 · 保留 | \n来源：\n | \n来源：\n | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:147` |
| AND-0413 · 改写 | 回答与来源超过笔记长度限制，请缩小提问范围 | 回答与来源超过航记长度限制，请缩小提问范围 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:155` |
| AND-0414 · 保留 | 资料辅导 · ${question.trim()} | 资料辅导 · ${question.trim()} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:156` |
| AND-0415 · 保留 | 资料辅导 | 资料辅导 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:157` |
| AND-0416 · 保留 | AI建议 | AI建议 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:157` |
| AND-0417 · 保留 | 本次预览已结束，请重新排程 | 本次预览已结束，请重新排程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterials.kt:179` |
| AND-0418 · 保留 | 操作失败，原输入已保留 | 操作失败，原输入已保留 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:55` |
| AND-0419 · 保留 | 文件超过512KiB，请按章节拆分 | 文件超过512KiB，请按章节拆分 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:71` |
| AND-0420 · 保留 | 无法读取文件 | 无法读取文件 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:73`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:97`（当前主流程页面或状态） |
| AND-0421 · 保留 | 文字超过10万字，请按章节拆分 | 文字超过10万字，请按章节拆分 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:78` |
| AND-0422 · 保留 | 已读取 $sourceName | 已读取 $sourceName | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:79` |
| AND-0423 · 保留 | 返回星图 | 返回星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:82`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:158`（当前主流程与共用状态） |
| AND-0424 · 保留 | 导入课程材料 | 导入课程材料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:88` |
| AND-0425 · 保留 | 更新《${editing!!.title}》v${editing!!.version} | 更新《${editing!!.title}》v${editing!!.version} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:88` |
| AND-0426 · 保留 | 资料标题 | 资料标题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:89` |
| AND-0427 · 保留 | 文字 | 文字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:90` |
| AND-0428 · 保留 | 粘贴原文（最多10万字） | 粘贴原文（最多10万字） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:91` |
| AND-0429 · 保留 | $sourceName · PDF ≤512KiB、50页 | $sourceName · PDF ≤512KiB、50页 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:92` |
| AND-0430 · 保留 | 选择文件（TXT / MD / PDF） | 选择文件（TXT / MD / PDF） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:93` |
| AND-0431 · 保留 | 预览 | 预览 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:94`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:571`（旧本地空间可达页面） |
| AND-0432 · 保留 | 取消更新 | 取消更新 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:95` |
| AND-0433 · 保留 | 预览：${parsed.spans.size} 个片段 · ${parsed.content.length} 字 | 预览：${parsed.spans.size} 个片段 · ${parsed.content.length} 字 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:98` |
| AND-0434 · 保留 | 已导入 | 已导入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:100` |
| AND-0435 · 保留 | 已保存 | 已保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:100`<br>`apps/android/app/src/main/java/com/keling/app/journey/JourneyScreen.kt:44`（当前主流程与共用状态） |
| AND-0436 · 保留 | 确认导入 | 确认导入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:100` |
| AND-0437 · 保留 | 保存新版本 | 保存新版本 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:100` |
| AND-0438 · 保留 | 我的资料 | 我的资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:102` |
| AND-0439 · 保留 | 阅读 | 阅读 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:106` |
| AND-0440 · 保留 | ${loaded.sourceName}（文字修订） | ${loaded.sourceName}（文字修订） | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:107` |
| AND-0441 · 保留 | 修订版本 | 修订版本 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:107` |
| AND-0442 · 保留 | 移除 | 移除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:108`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:96`（当前主流程页面或状态） |
| AND-0443 · 保留 | 提取知识点 | 提取知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:111` |
| AND-0444 · 保留 | 知识点候选 · 待确认 | 知识点候选 · 待确认 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:113` |
| AND-0445 · 保留 | 知识点已添加 | 知识点已添加 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:115` |
| AND-0446 · 保留 | 确认添加 | 确认添加 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:115`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3448`（旧本地空间可达页面及其辅助） |
| AND-0447 · 保留 | 资料问答 | 资料问答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:118`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:94`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:188`（当前主流程页面或状态） |
| AND-0448 · 保留 | 使用自己的模型 | 使用自己的模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:119`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:204`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:39`（当前主流程与共用状态） |
| AND-0449 · 保留 | 配置模型 | 配置模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:120`<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetScreen.kt:207`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetTutorDialog.kt:42`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:81`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:76`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:47`（当前主流程页面或状态） |
| AND-0450 · 保留 | ${accessState.provider?.name ?: accessState.providerId} · ${accessState.model.ifBlank { "选择模型" }} | ${accessState.provider?.name ?: accessState.providerId} · ${accessState.model.ifBlank { "选择模型" }} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:120` |
| AND-0451 · 保留 | 公共模型暂不可用 · 重试 | 公共模型暂不可用 · 重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:123` |
| AND-0452 · 保留 | 你的问题 | 你的问题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:124` |
| AND-0453 · 保留 | 正在生成 | 正在生成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:128` |
| AND-0454 · 保留 | 发送问题 | 发送问题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:128` |
| AND-0455 · 保留 | 已取消等待，问题已保留 | 已取消等待，问题已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:129` |
| AND-0456 · 保留 | 取消等待 | 取消等待 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:129`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:129`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:103`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/AuthFeedback.kt:17`（当前主流程页面或状态） |
| AND-0457 · 保留 | 来源：${source["title"]?.jsonPrimitive?.content.orEmpty()} · ${source["text"]?.jsonPrimitive?.content.orEmpty().take(350)} | 来源：${source["title"]?.jsonPrimitive?.content.orEmpty()} · ${source["text"]?.jsonPrimitive?.content.orEmpty().take(350)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:131` |
| AND-0458 · 改写 | 已保存为笔记 | 已保存为航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:133` |
| AND-0459 · 改写 | 保存为课程笔记 | 保存为课程航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:133` |
| AND-0460 · 改写 | 查看笔记 | 查看航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:134` |
| AND-0461 · 保留 | Key 退出试用即清除 | Key 退出试用即清除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:140`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:54`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:46`（当前主流程页面或状态） |
| AND-0462 · 保留 | Key 离开本页即清除 | Key 离开本页即清除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:140` |
| AND-0463 · 保留 | ${doc.spans.size} 个片段 | ${doc.spans.size} 个片段 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:142` |
| AND-0464 · 保留 | 移除《${doc.title}》？ | 移除《${doc.title}》？ | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:144` |
| AND-0465 · 保留 | 移除后停止使用此资料，历史引用保留。 | 移除后停止使用此资料，历史引用保留。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:144` |
| AND-0466 · 保留 | 确认移除 | 确认移除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:144` |
| AND-0467 · 保留 | 旧资料读取失败 | 旧资料读取失败 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:17` |
| AND-0468 · 改写 | 历史资料 | 历史资料（只读预览） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:19`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:252`（当前主流程页面或状态） |
| AND-0469 · 保留 | 正在读取… | 正在读取… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:22` |
| AND-0470 · 保留 | 未找到旧存档 | 未找到旧存档 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:24` |
| AND-0471 · 保留 | 当前账号存档 | 当前账号存档 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:26` |
| AND-0472 · 保留 | 其他账号存档 · 只读 | 其他账号存档 · 只读 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:26` |
| AND-0473 · 保留 | 归属不明 · 只读 | 归属不明 · 只读 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:26` |
| AND-0474 · 改写 | 课程 ${old.courses?.toString() ?: "未知"} · 笔记 ${old.notes?.toString() ?: "未知"} · 任务 ${old.tasks?.toString() ?: "未知"} | 课程 ${old.courses?.toString() ?: "未知"} · 航记 ${old.notes?.toString() ?: "未知"} · 任务 ${old.tasks?.toString() ?: "未知"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:27` |
| AND-0475 · 保留 | 本机存档：等级 ${old.level ?: "未读到"}，结晶 ${old.crystals ?: "未读到"}，能量 ${old.energy ?: "未读到"} | 本机存档：等级 ${old.level ?: "未读到"}，结晶 ${old.crystals ?: "未读到"}，能量 ${old.energy ?: "未读到"} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:28` |
| AND-0476 · 保留 | 当前云账号：Lv.${it.level}，结晶 ${it.crystals}，历史能量 ${it.energy} | 当前云账号：Lv.${it.level}，结晶 ${it.crystals}，历史能量 ${it.energy} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:31` |
| AND-0477 · 保留 | 收起 | 收起 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/expedition/LegacyPreviewDialog.kt:33`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:427`（当前主入口与导航）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:432`（当前主入口与导航）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:96`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/settings/PastoralSettingsScreen.kt:80`（当前主流程页面或状态） |
| AND-1966 · 改写 | 学习笔记 | 学习备注 | 学习时长自报的备注字段（不创建航记对象）<br>`apps/android/app/src/main/java/com/keling/app/expedition/ExpeditionScreen.kt:157` |

### 旧本地空间可达页面

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0253 · 改写 | 学习笔记 | 航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:490` |
| AND-1435 · 改写 | 温室 | 星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1001`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1901` |
| AND-1790 · 改写 | 星球培育温室 | 本地星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:208` |
| AND-1791 · 保留 | 呵护每一颗知识星球 | 呵护每一颗知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:214` |
| AND-1792 · 改写 | 培育星球 | 课程数量 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:286` |
| AND-1793 · 保留 | 茁壮成长 | 茁壮成长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:293`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:555` |
| AND-1794 · 保留 | 需要关爱 | 需要关爱 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:300`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:558` |
| AND-1795 · 保留 | 任务 | 任务 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:529` |
| AND-1796 · 保留 | 健康成长 | 健康成长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:556` |
| AND-1797 · 保留 | 正在生长 | 正在生长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:557` |
| AND-1798 · 保留 | 课程 | 课程 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:616` |
| AND-1799 · 改写 | 温室还是空的呢 | 本地星图还没有星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:626` |
| AND-1800 · 保留 | 创建 | 创建 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:655`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:203`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:1027` |
| AND-1801 · 保留 | 种下星球 | 种下星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:660` |
| AND-1802 · 保留 | 种下新星球 | 种下新星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:691` |
| AND-1803 · 保留 | 调整星球 | 调整星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:691` |
| AND-1804 · 保留 | 为你的知识星球起个名字 | 为你的知识星球起个名字 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:697` |
| AND-1805 · 保留 | 输入星球名称 | 输入星球名称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:715` |
| AND-1806 · 保留 | 选择星球外观 | 选择星球外观 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:734` |
| AND-1807 · 保留 | 确认种植 | 确认种植 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:777` |
| AND-1808 · 改写 | 我的星球花园 | 本地星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:149` |
| AND-1809 · 改写 | 培育你的知识星球 | 从一个主题出发，留下自己的发现。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:150` |
| AND-1810 · 保留 | 完成任务收获成长 | 完成任务收获成长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:172` |
| AND-1811 · 保留 | 星球园丁 | 星球园丁 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:457`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1449` |
| AND-1812 · 保留 | 星球精灵在线 | 星球精灵在线 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:635`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1575` |
| AND-1813 · 改写 | $pendingTasks 个星球等待培育 | 还有 $pendingTasks 项任务待完成 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:645`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1585` |
| AND-1814 · 保留 | 点击与精灵对话 | 点击与精灵对话 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:646`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1586` |
| AND-1815 · 改写 | 花园还是空的 | 本地星图还没有星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:844`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1740` |
| AND-1816 · 保留 | 种下你的第一颗知识星球 | 种下你的第一颗知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:854`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1750` |
| AND-1817 · 保留 | 历史自评 $masteryPercent% | 历史自评 $masteryPercent% | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:971`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1866` |
| AND-1818 · 改写 | 星球培育 | 探索星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1002`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1902` |
| AND-1819 · 改写 | 培育计划 | 学习计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1011`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1911` |
| AND-1820 · 保留 | 个人中心 | 个人中心 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1027`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1920`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:197` |
| AND-1821 · 保留 | 知识记录 | 知识记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1036`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1929` |
| AND-1822 · 保留 | 制定学习计划 | 制定学习计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1181`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:2070` |
| AND-1823 · 保留 | ${task.estimatedMinutes}分钟 | ${task.estimatedMinutes}分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1292`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:2196` |
| AND-1824 · 保留 | 能量 | 能量 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1304`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:2207` |
| AND-1825 · 保留 | 水晶 | 水晶 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1320`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:2223` |
| AND-1826 · 保留 | 等级 | 等级 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1433` |
| AND-1827 · 保留 | 签到日历 | 签到日历 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:2291` |
| AND-1828 · 保留 | 布局保存失败，请重试 | 布局保存失败，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:53` |
| AND-1829 · 保留 | 知识点保存失败，请检查前置关系 | 知识点保存失败，请检查前置关系 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/knowledge/MindMapKnowledgeGraphScreen.kt:57` |
| AND-1830 · 改写 | 知识笔记 | 航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:180` |
| AND-1831 · 保留 | 记录学习点滴 | 记录学习点滴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:186` |
| AND-1832 · 改写 | AI帮你记笔记 | AI帮你记航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:273` |
| AND-1833 · 改写 | AI 笔记 | AI 航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:280` |
| AND-1834 · 改写 | 笔记 | 航记 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:481` |
| AND-1835 · 改写 | 还没有笔记 | 还没有航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:491` |
| AND-1836 · 改写 | 创建笔记 | 创建航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:520` |
| AND-1837 · 保留 | 暂无内容 | 暂无内容 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:610` |
| AND-1838 · 改写 | 开始输入笔记内容... | 写下发现、疑问与依据…… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:630` |
| AND-1839 · 保留 | 设置 | 设置 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:216` |
| AND-1840 · 保留 | 成就 | 成就 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:370`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:560` |
| AND-1841 · 保留 | 学习统计 | 学习统计 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:443` |
| AND-1842 · 保留 | 查看报告 | 查看报告 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:450` |
| AND-1843 · 保留 | ${statistics.totalStudyMinutes}分钟 | ${statistics.totalStudyMinutes}分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:463` |
| AND-1844 · 保留 | 累计学习 | 累计学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:464` |
| AND-1845 · 保留 | ${statistics.streakDays}天 | ${statistics.streakDays}天 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:469` |
| AND-1846 · 保留 | 连续学习 | 连续学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:470`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:308`（历史页面候选（未证明当前路由调用）） |
| AND-1847 · 保留 | 完成任务 | 完成任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:484`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:301`（历史页面候选（未证明当前路由调用）） |
| AND-1848 · 保留 | 快捷功能 | 快捷功能 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:546` |
| AND-1849 · 保留 | 已解锁${unlockedAchievements}个 | 已解锁${unlockedAchievements}个 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:561` |
| AND-1850 · 保留 | 报告 | 报告 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:568` |
| AND-1851 · 保留 | 学习分析 | 学习分析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:569` |
| AND-1852 · 保留 | 应用配置 | 应用配置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:577` |
| AND-1853 · 保留 | 已解锁成就 | 已解锁成就 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:672` |
| AND-1854 · 保留 | 暂无成就 | 暂无成就 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:693` |
| AND-1855 · 保留 | 修改昵称 | 修改昵称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:758` |
| AND-1856 · 保留 | 输入新昵称 | 输入新昵称 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:769` |
| AND-1857 · 保留 | 确认 | 确认 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:788` |
| AND-1900 · 保留 | 搜索任务或课程 | 搜索任务或课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:132` |
| AND-1901 · 保留 | 无匹配任务 | 无匹配任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:148` |
| AND-1902 · 保留 | 云端执行 | 云端执行 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:163` |
| AND-1903 · 保留 | 待执行 | 待执行 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:445`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:603` |
| AND-1904 · 保留 | 能量奖励 | 能量奖励 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:473` |
| AND-1905 · 保留 | 今日进度 | 今日进度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:490` |
| AND-1906 · 保留 | 全部任务 | 全部任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:602` |
| AND-1907 · 保留 | 完成 | 完成 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:857` |
| AND-1908 · 保留 | 没有待执行任务 | 没有待执行任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:931` |
| AND-1909 · 保留 | 暂无完成记录 | 暂无完成记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:932` |
| AND-1910 · 保留 | 暂无已完成任务 | 暂无已完成任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:932` |
| AND-1911 · 改写 | 培育计划板空空的 | 今天还没有任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:933` |
| AND-1912 · 保留 | 呼叫精灵助手 | 呼叫精灵助手 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:1032` |
| AND-1964 · 改写 | Planet $index | 星球 $index | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:760` |
| AND-1965 · 改写 | AI | AI 辅助整理 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:263` |

### 旧本地空间可达页面及其辅助

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0673 · 保留 | 未找到星球详情。 | 未找到星球详情。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2255` |
| AND-0674 · 改写 | 返回温室 | 返回本地星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2258` |
| AND-0675 · 保留 | 去生成并展示 | 去生成并展示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2279` |
| AND-0676 · 保留 | 暂不展示 | 暂不展示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2291` |
| AND-0677 · 改写 | 生成知识图谱？ | 生成知识星图？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2294` |
| AND-0678 · 改写 | 暂无知识图谱 | 暂无知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2297` |
| AND-0679 · 保留 | $nodeCount 个知识点 | $nodeCount 个知识点 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2412` |
| AND-0680 · 保留 | 历史自评 ${(node.masteryLevel * 100).toInt()}% | 历史自评 ${(node.masteryLevel * 100).toInt()}% | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2444` |
| AND-0681 · 保留 | 还有 ${nodeCount - 5} 个知识点... | 还有 ${nodeCount - 5} 个知识点... | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2456` |
| AND-0682 · 保留 | 暂无知识点 | 暂无知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2464`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:576`（历史页面候选（未证明当前路由调用）） |
| AND-0683 · 改写 | 查看完整知识图谱 | 查看完整知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2472` |
| AND-0684 · 改写 | 去和恒星引擎添加知识点 | 请重明协助整理知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2472` |
| AND-0685 · 改写 | 还没有形成知识图谱 | 还没有形成知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2492` |
| AND-0686 · 改写 | 未形成知识图谱？让恒星引擎来帮忙~ | 还没有知识星图？可以请重明协助整理，再由你核对。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2499` |
| AND-0687 · 改写 | 去和恒星引擎生成图谱 | 请重明协助整理知识星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2505` |
| AND-0688 · 保留 | 本星球任务 | 本星球任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2519` |
| AND-0696 · 保留 | 未找到任务详情 | 未找到任务详情 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2723` |
| AND-0697 · 保留 | 任务详情 | 任务详情 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2803` |
| AND-0698 · 保留 | 紧急 | 紧急 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2820`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:559`（共享组件（按调用入口确认可达性）） |
| AND-0699 · 保留 | 重要 | 重要 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2821`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:72`（共享组件（按调用入口确认可达性）） |
| AND-0700 · 保留 | 普通 | 普通 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2822`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:557`（共享组件（按调用入口确认可达性）） |
| AND-0701 · 保留 | 预计 ${task.estimatedMinutes} 分钟 | 预计 ${task.estimatedMinutes} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2890` |
| AND-0702 · 保留 | 能量 | 能量 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2948`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3064`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:368`（旧本地空间可达页面） |
| AND-0703 · 保留 | 结晶 | 结晶 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2949`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3065`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:369`（旧本地空间可达页面） |
| AND-0704 · 保留 | 经验 | 经验 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2950`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3066` |
| AND-0705 · 保留 | 对任务有困惑？ | 对任务有困惑？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2972` |
| AND-0706 · 改写 | 问问恒星引擎吧 | 问问重明 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2978` |
| AND-0707 · 保留 | 去问问 | 去问问 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2984` |
| AND-0708 · 保留 | 任务完成！ | 任务完成！ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3049` |
| AND-0709 · 保留 | 学习时长约 ${minutes.coerceAtLeast(1)} 分钟 | 学习时长约 ${minutes.coerceAtLeast(1)} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3056`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3101` |
| AND-0710 · 保留 | 完成记录 | 完成记录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3070`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:209`（当前主流程页面或状态） |
| AND-0711 · 保留 | 结束本次任务？ | 结束本次任务？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3093` |
| AND-0712 · 保留 | 再学一会儿 | 再学一会儿 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3115` |
| AND-0713 · 保留 | 尚未开放 | 尚未开放 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3129`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3140` |
| AND-0714 · 保留 | 课程时间 | 课程时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3236` |
| AND-0715 · 保留 | ＋ 添加课时 | ＋ 添加课时 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3264` |
| AND-0716 · 改写 | 请先在培育温室创建课程 | 请先在本地星图创建课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3269` |
| AND-0717 · 保留 | 暂无课时安排 | 暂无课时安排 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3295` |
| AND-0718 · 保留 | 暂无课表 | 暂无课表 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3300` |
| AND-0719 · 保留 | 添加课时 | 添加课时 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3371` |
| AND-0720 · 保留 | 为课程安排上课时间 | 为课程安排上课时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3377` |
| AND-0721 · 保留 | 选择星期 | 选择星期 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3398` |
| AND-0722 · 保留 | 开始时间 | 开始时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3412`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:134`（共享组件（按调用入口确认可达性）） |

### 共享组件（按调用入口确认可达性）

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-1356 · 保留 | ${task.estimatedMinutes}分钟 · ${task.rewards.energy}⚡ | ${task.estimatedMinutes}分钟 · ${task.rewards.energy}⚡ | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Cards.kt:318` |
| AND-1357 · 保留 | 用户头像 | 用户头像 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Cards.kt:380`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1401`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:303`（旧本地空间可达页面） |
| AND-1358 · 保留 | yyyy年MM月 | yyyy年MM月 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:119` |
| AND-1359 · 保留 | 上个月 | 上个月 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:136` |
| AND-1360 · 保留 | 下个月 | 下个月 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:158` |
| AND-1361 · 保留 | 累计签到 | 累计签到 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:356` |
| AND-1362 · 保留 | $totalDays 天 | $totalDays 天 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:357` |
| AND-1363 · 保留 | 连续签到 | 连续签到 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:363` |
| AND-1364 · 保留 | $consecutiveDays 天 | $consecutiveDays 天 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:364` |
| AND-1365 · 保留 | 本月签到 | 本月签到 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:370` |
| AND-1366 · 保留 | $monthDays 天 | $monthDays 天 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInCalendar.kt:371` |
| AND-1367 · 保留 | 今日已签到 ✨ | 今日已签到 ✨ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:79` |
| AND-1368 · 保留 | 每日签到 | 每日签到 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:79` |
| AND-1369 · 保留 | 已连续签到 $consecutiveDays 天 | 已连续签到 $consecutiveDays 天 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:88` |
| AND-1370 · 保留 | 签到获取奖励 | 签到获取奖励 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:88` |
| AND-1371 · 保留 | 签到领取奖励 | 签到领取奖励 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:140` |
| AND-1372 · 保留 | 明天再来吧~ | 明天再来吧~ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:159` |
| AND-1373 · 保留 | 连续 | 连续 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:228` |
| AND-1374 · 保留 | 天 | 天 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:239`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:307`（历史页面候选（未证明当前路由调用）） |
| AND-1375 · 保留 | 本周奖励 | 本周奖励 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:262` |
| AND-1376 · 保留 | 成功 | 成功 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:397` |
| AND-1377 · 保留 | 签到成功！ | 签到成功！ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:402` |
| AND-1378 · 保留 | 苔藓绿 | 苔藓绿 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:58` |
| AND-1379 · 保留 | 恒星橙 | 恒星橙 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:59` |
| AND-1380 · 保留 | 雾玫瑰 | 雾玫瑰 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:60` |
| AND-1381 · 保留 | 天空蓝 | 天空蓝 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:61` |
| AND-1382 · 保留 | 薰衣草 | 薰衣草 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:62` |
| AND-1383 · 保留 | 日落红 | 日落红 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:63` |
| AND-1384 · 保留 | 森林绿 | 森林绿 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:64` |
| AND-1385 · 保留 | 深海蓝 | 深海蓝 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:65` |
| AND-1386 · 保留 | 樱花粉 | 樱花粉 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:66` |
| AND-1387 · 保留 | 柠檬黄 | 柠檬黄 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:67` |
| AND-1388 · 保留 | 编辑课程 | 编辑课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:238` |
| AND-1389 · 保留 | 创建新课程 | 创建新课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:238` |
| AND-1390 · 保留 | 基本信息 | 基本信息 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:251` |
| AND-1391 · 保留 | 时间安排 | 时间安排 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:251` |
| AND-1392 · 保留 | 主题设置 | 主题设置 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:251` |
| AND-1393 · 保留 | 高级选项 | 高级选项 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:251` |
| AND-1394 · 保留 | 课程名称 * | 课程名称 * | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:357` |
| AND-1395 · 保留 | 如：高等数学 | 如：高等数学 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:358` |
| AND-1396 · 保留 | 课程代码 | 课程代码 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:374` |
| AND-1397 · 保留 | 如：MA101 | 如：MA101 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:375` |
| AND-1398 · 保留 | 授课教师 | 授课教师 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:389` |
| AND-1399 · 保留 | 教师姓名 | 教师姓名 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:390` |
| AND-1400 · 保留 | 上课地点 | 上课地点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:404` |
| AND-1401 · 保留 | 如：教学楼A301 | 如：教学楼A301 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:405` |
| AND-1402 · 保留 | 选择上课时间 | 选择上课时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:432` |
| AND-1403 · 保留 | 已选时间： | 已选时间： | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:534` |
| AND-1404 · 保留 | 选择主题颜色 | 选择主题颜色 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:594` |
| AND-1405 · 保留 | 选择星球形象 | 选择星球形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:640` |
| AND-1406 · 保留 | 课程星球 | 课程星球 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:740` |
| AND-1407 · 保留 | 学分 | 学分 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:776` |
| AND-1408 · 保留 | 学期 | 学期 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:813` |
| AND-1409 · 保留 | 如：2025春季 | 如：2025春季 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:814` |
| AND-1410 · 保留 | 考试日期（可选） | 考试日期（可选） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:825` |
| AND-1411 · 保留 | yyyy年MM月dd日 | yyyy年MM月dd日 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:832` |
| AND-1412 · 保留 | 清除 | 清除 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:843`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:347`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:134`（旧本地空间可达页面） |
| AND-1413 · 保留 | 设置考试日期 | 设置考试日期 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:848` |
| AND-1414 · 保留 | 上一步 | 上一步 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:889` |
| AND-1415 · 保留 | 完成 | 完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:904`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:566`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:625`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:683`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:163`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:673`（旧本地空间可达页面） |
| AND-1416 · 保留 | ${year}春季 | ${year}春季 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:922` |
| AND-1417 · 保留 | ${year}秋季 | ${year}秋季 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:924` |
| AND-1418 · 保留 | ${year - 1}秋季 | ${year - 1}秋季 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:926` |
| AND-1419 · 保留 | 游客模式 | 游客模式 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/GuestModeLabel.kt:34` |
| AND-1420 · 保留 | 创建知识点 | 创建知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:94` |
| AND-1421 · 保留 | 编辑知识点 | 编辑知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:94` |
| AND-1422 · 保留 | 知识点名称 * | 知识点名称 * | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:121` |
| AND-1423 · 保留 | 如：极限的定义 | 如：极限的定义 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:122` |
| AND-1424 · 保留 | 知识点描述 | 知识点描述 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:138` |
| AND-1425 · 保留 | 简要描述这个知识点... | 简要描述这个知识点... | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:139` |
| AND-1426 · 保留 | 难度等级 | 难度等级 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:149` |
| AND-1427 · 保留 | 前置知识点 | 前置知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:162` |
| AND-1428 · 保留 | 创建 | 创建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:222`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:192`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:275`（当前主流程页面或状态） |
| AND-1429 · 保留 | 简单 | 简单 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:262` |
| AND-1430 · 保留 | 较易 | 较易 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:263` |
| AND-1431 · 保留 | 中等 | 中等 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:264` |
| AND-1432 · 保留 | 较难 | 较难 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:265` |
| AND-1433 · 保留 | 困难 | 困难 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:266` |
| AND-1434 · 保留 | 任务 | 任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Navigation.kt:66`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:114`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1010`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1910`（旧本地空间可达页面） |
| AND-1436 · 保留 | 圣殿 | 圣殿 | 内部匹配词（非显示文案；实施须与标题适配）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Navigation.kt:68` |
| AND-1437 · 保留 | 周${name} | 周${name} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:231` |
| AND-1438 · 保留 | 课程时长 | 课程时长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:255` |
| AND-1439 · 保留 | ${duration}分钟 | ${duration}分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:270` |
| AND-1440 · 保留 | ${selectedDuration} 分钟 | ${selectedDuration} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:304` |
| AND-1441 · 保留 | 选择课程 | 选择课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:327`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:87`（当前主流程页面或状态） |
| AND-1442 · 改写 | 暂无课程，请先在培育温室创建课程 | 暂无课程，请先在本地星图创建课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Pickers.kt:342` |
| AND-1443 · 保留 | ✓ 已选择 | ✓ 已选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/PlanetPicker.kt:71` |
| AND-1444 · 保留 | 选择 | 选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/PlanetPicker.kt:71` |
| AND-1445 · 保留 | 保存中… | 保存中… | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/PlanetPicker.kt:79` |
| AND-1446 · 保留 | 确定 | 确定 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/PlanetPicker.kt:79` |
| AND-1447 · 保留 | 待复习 | 待复习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:73` |
| AND-1448 · 保留 | 想法 | 想法 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:74` |
| AND-1449 · 保留 | 待办 | 待办 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:75` |
| AND-1450 · 保留 | 参考 | 参考 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:76` |
| AND-1451 · 保留 | 开始输入... | 开始输入... | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:112`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:769` |
| AND-1452 · 保留 | 颜色 | 颜色 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:323` |
| AND-1453 · 保留 | 高亮 | 高亮 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:487` |
| AND-1454 · 保留 | 选择文字颜色 | 选择文字颜色 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:538` |
| AND-1455 · 保留 | 选择高亮颜色 | 选择高亮颜色 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:588` |
| AND-1456 · 保留 | 无 | 无 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:616` |
| AND-1457 · 保留 | 选择字体大小 | 选择字体大小 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:647` |
| AND-1458 · 改写 | 笔记分类 | 航记分类 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:700` |
| AND-1459 · 保留 | 无分类 | 无分类 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/RichTextEditor.kt:722` |
| AND-1460 · 保留 | $label：${values.joinToString("，然后").ifBlank { emptyText }} | $label：${values.joinToString("，然后").ifBlank { emptyText }} | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/components/StellarArrow.kt:39` |
| AND-1461 · 保留 | 请选择 | 请选择 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/StellarArt.kt:140` |
| AND-1462 · 保留 | 编辑任务 | 编辑任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:93` |
| AND-1463 · 保留 | 创建任务 | 创建任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:93`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:112`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:208`（旧本地空间可达页面） |
| AND-1464 · 保留 | 手动创建 | 手动创建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:105` |
| AND-1465 · 保留 | 使用模板 | 使用模板 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:105` |
| AND-1466 · 保留 | ${template.defaultDuration}分钟 | ${template.defaultDuration}分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:310` |
| AND-1467 · 保留 | 任务标题 * | 任务标题 * | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:351` |
| AND-1468 · 保留 | 任务描述 | 任务描述 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:367` |
| AND-1469 · 保留 | 关联课程 | 关联课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:378` |
| AND-1470 · 保留 | 不关联 | 不关联 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:394` |
| AND-1471 · 保留 | 任务类型 | 任务类型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:422` |
| AND-1472 · 保留 | 优先级 | 优先级 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:434` |
| AND-1473 · 保留 | 预计时长：$estimatedMinutes 分钟 | 预计时长：$estimatedMinutes 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:446` |
| AND-1474 · 改写 | 日常培育 | 日常任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:473` |
| AND-1475 · 保留 | 深度探索 | 深度探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:474` |
| AND-1476 · 保留 | 复习仪式 | 复习仪式 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:475` |
| AND-1477 · 保留 | 可选 | 可选 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:555` |
| AND-1478 · 保留 | 较低 | 较低 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:556` |
| AND-1479 · 保留 | 较高 | 较高 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:558` |
| AND-1480 · 保留 | 未能打开指南，请检查浏览器 | 未能打开指南，请检查浏览器 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/UsageGuideButton.kt:22` |
| AND-1481 · 保留 | 使用指南 | 使用指南 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/components/UsageGuideButton.kt:24` |
| AND-1967 · 保留 | 温室 | 温室 | 内部匹配词（非显示文案；实施须与标题适配）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Navigation.kt:67` |

### 接口反馈与内置游客数据

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0761 · 保留 | 模型任务编号无效 | 模型任务编号无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/AiJobs.kt:37` |
| AND-0762 · 保留 | 模型任务访问凭据缺失 | 模型任务访问凭据缺失 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/AiJobs.kt:39` |
| AND-0763 · 保留 | 模型任务没有返回结果，请重试 | 模型任务没有返回结果，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/AiJobs.kt:53` |
| AND-0764 · 保留 | 模型任务状态异常，请重试 | 模型任务状态异常，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/AiJobs.kt:55` |
| AND-0765 · 保留 | 模型等待超时，输入已保留，请重试 | 模型等待超时，输入已保留，请重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/AiJobs.kt:59` |
| AND-0766 · 保留 | 邮箱或密码错误，请检查后重试 | 邮箱或密码错误，请检查后重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:88` |
| AND-0767 · 保留 | 没有权限执行此操作 | 没有权限执行此操作 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:89` |
| AND-0768 · 保留 | 数据冲突，请检查后重试 | 数据冲突，请检查后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:90` |
| AND-0769 · 保留 | 请求过于频繁，请稍后重试 | 请求过于频繁，请稍后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:91` |
| AND-0770 · 保留 | 服务暂时不可用，请稍后重试 | 服务暂时不可用，请稍后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:92` |
| AND-0771 · 保留 | 请求失败（${response.status.value}），请检查输入后重试 | 请求失败（${response.status.value}），请检查输入后重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:93` |
| AND-0772 · 保留 | 游客凭据只能用于本次内存，不能发送到账号 API | 游客凭据只能用于本次内存，不能发送到账号 API | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/ApiClient.kt:469` |
| AND-0773 · 保留 | 新的学习对话 | 新的学习对话 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/AssistantApi.kt:13` |
| AND-0774 · 保留 | 未能保存服务地址，请重试 | 未能保存服务地址，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:30` |
| AND-0775 · 保留 | 请输入完整的 HTTPS 服务地址 | 请输入完整的 HTTPS 服务地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:37` |
| AND-0776 · 改写 | 请填写 HTTPS 服务地址，例如 https://你的课灵域名/api | 请填写 HTTPS 服务地址，例如 https://你的服务域名/api | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:42` |
| AND-0777 · 改写 | 该地址未返回课灵服务信息，请核对地址 | 该地址未返回太微游服务信息，请核对地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:52` |
| AND-0778 · 保留 | 账号数据库暂不可用，请稍后重试 | 账号数据库暂不可用，请稍后重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:55` |
| AND-0779 · 保留 | 服务请求失败 | 服务请求失败 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:61` |
| AND-0780 · 保留 | 无法解析学习服务地址。请切换 Wi-Fi / 移动网络后重试，或打开连接检测核对服务地址。 | 无法解析学习服务地址。请切换 Wi-Fi / 移动网络后重试，或打开连接检测核对服务地址。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:62` |
| AND-0781 · 保留 | 无法建立安全连接。请检查设备日期与网络，连接检测中核对服务地址。 | 无法建立安全连接。请检查设备日期与网络，连接检测中核对服务地址。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:63` |
| AND-0782 · 保留 | 当前网络无法连接学习服务或连接超时。请切换 Wi-Fi / 移动网络后重试。电脑能打开网页不代表手机可连接；可在连接检测中查看服务地址。 | 当前网络无法连接学习服务或连接超时。请切换 Wi-Fi / 移动网络后重试。电脑能打开网页不代表手机可连接；可在连接检测中查看服务地址。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:65` |
| AND-0783 · 保留 | 服务返回的数据无法识别，请检查服务地址或更新应用。 | 服务返回的数据无法识别，请检查服务地址或更新应用。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:66` |
| AND-0784 · 保留 | 操作未完成，请重试 | 操作未完成，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:67` |
| AND-0785 · 保留 | 请输入有效邮箱地址 | 请输入有效邮箱地址 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:72` |
| AND-0786 · 保留 | 名字需为 1–80 个字符 | 名字需为 1–80 个字符 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:73` |
| AND-0787 · 保留 | 密码需为 10–128 位 | 密码需为 10–128 位 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:74`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:107`（当前主流程页面或状态） |
| AND-0788 · 保留 | 请输入密码 | 请输入密码 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:75`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/auth/RegisterScreen.kt:104`（当前主流程页面或状态） |
| AND-0789 · 保留 | 密码不能超过 128 位 | 密码不能超过 128 位 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/ConnectionSettings.kt:76` |
| AND-0790 · 保留 | 参考答案与解析或可核对的依据不一致。 | 参考答案与解析或可核对的依据不一致。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:10` |
| AND-0791 · 保留 | 排序题缺少可核对的先后关系或共同尺度。 | 排序题缺少可核对的先后关系或共同尺度。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:11` |
| AND-0792 · 保留 | 排序依据存在并列，不能得到唯一顺序。 | 排序依据存在并列，不能得到唯一顺序。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:12` |
| AND-0793 · 保留 | 题面或本区讲解没有给足作答所需条件。 | 题面或本区讲解没有给足作答所需条件。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:13` |
| AND-0794 · 保留 | 部分内容缺少检索资料的支持。 | 部分内容缺少检索资料的支持。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:14` |
| AND-0795 · 保留 | 内容把资料中尚不确定的说法写成了确定事实。 | 内容把资料中尚不确定的说法写成了确定事实。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:15` |
| AND-0796 · 保留 | 题目、答案或比较依据的单位不一致。 | 题目、答案或比较依据的单位不一致。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:16` |
| AND-0797 · 保留 | 生成结果中有字段缺失、类型或长度不符合约定。 | 生成结果中有字段缺失、类型或长度不符合约定。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:17` |
| AND-0798 · 保留 | 生成结果未完整满足所选题量、题型组合、图谱或引用要求。 | 生成结果未完整满足所选题量、题型组合、图谱或引用要求。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:18` |
| AND-0799 · 保留 | 题目选项不完整，或答案索引无效。 | 题目选项不完整，或答案索引无效。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:19` |
| AND-0800 · 保留 | 生成的题目标识、选项或参考答案存在不允许的重复。 | 生成的题目标识、选项或参考答案存在不允许的重复。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:20` |
| AND-0801 · 保留 | 生成内容的引用未对应到本次有效资料。 | 生成内容的引用未对应到本次有效资料。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:21` |
| AND-0802 · 保留 | 区域先修关系或补充练习的关联不符合要求。 | 区域先修关系或补充练习的关联不符合要求。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:22` |
| AND-0803 · 改写 | 知识图谱的节点或关系无效，或层级存在循环。 | 知识星图的节点或关系无效，或层级存在循环。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:23` |
| AND-0804 · 保留 | 生成内容超过了本次星球的容量限制。 | 生成内容超过了本次星球的容量限制。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:24` |
| AND-0805 · 保留 | 审核引用未能逐字对应到实际材料。 | 审核引用未能逐字对应到实际材料。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:25` |
| AND-0806 · 保留 | 审核未完整覆盖应检查的题目、区域或知识点。 | 审核未完整覆盖应检查的题目、区域或知识点。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:26` |
| AND-0807 · 保留 | 审核提供的排序依据、比较值或单位无法核对。 | 审核提供的排序依据、比较值或单位无法核对。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:27` |
| AND-0808 · 保留 | 审核结果的字段或引用目标不符合约定，无法确认通过。 | 审核结果的字段或引用目标不符合约定，无法确认通过。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:28` |
| AND-0809 · 保留 | 形象规划没有明确关键词对应的主要事物。 | 形象规划没有明确关键词对应的主要事物。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:29` |
| AND-0810 · 保留 | 主要事物的形象依据未能对应到实际检索资料。 | 主要事物的形象依据未能对应到实际检索资料。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:30` |
| AND-0811 · 保留 | 形象规划未把有依据的主体特征用于星球轮廓和地貌。 | 形象规划未把有依据的主体特征用于星球轮廓和地貌。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:31` |
| AND-0812 · 保留 | 形象规划的特征、配色或来源字段不完整。 | 形象规划的特征、配色或来源字段不完整。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:32` |
| AND-0813 · 保留 | 这一步等待服务响应超时。 | 这一步等待服务响应超时。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:35` |
| AND-0814 · 保留 | 请稍后重试；减少主题范围也可能缩短等待。 | 请稍后重试；减少主题范围也可能缩短等待。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:35` |
| AND-0815 · 保留 | 当前请求过于频繁。 | 当前请求过于频繁。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:36` |
| AND-0816 · 保留 | 请等正在进行的任务结束，稍后再试。 | 请等正在进行的任务结束，稍后再试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:36` |
| AND-0817 · 保留 | 模型服务限制了这次请求。 | 模型服务限制了这次请求。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:37` |
| AND-0818 · 保留 | 请稍后重试；持续出现时请检查服务限额。 | 请稍后重试；持续出现时请检查服务限额。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:37` |
| AND-0819 · 保留 | 所需模型服务尚未连接或启用。 | 所需模型服务尚未连接或启用。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:38` |
| AND-0820 · 保留 | 请检查模型连接设置，或联系维护者。 | 请检查模型连接设置，或联系维护者。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:38` |
| AND-0821 · 保留 | 所选模型尚未启用或不支持这项操作。 | 所选模型尚未启用或不支持这项操作。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:39` |
| AND-0822 · 保留 | 请选择已启用的模型。 | 请选择已启用的模型。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:39` |
| AND-0823 · 保留 | 模型服务拒绝了本次访问。 | 模型服务拒绝了本次访问。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:40` |
| AND-0824 · 保留 | 请检查模型连接权限和凭据配置。 | 请检查模型连接权限和凭据配置。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:40` |
| AND-0825 · 保留 | 这项操作需要登录账号。 | 这项操作需要登录账号。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:41` |
| AND-0826 · 保留 | 请登录后继续。 | 请登录后继续。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:41` |
| AND-0827 · 保留 | 本次未能连接到模型服务。 | 本次未能连接到模型服务。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:42` |
| AND-0828 · 保留 | 请检查网络后重试。 | 请检查网络后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:42` |
| AND-0829 · 保留 | 模型没有返回可用的完整结果。 | 模型没有返回可用的完整结果。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:43` |
| AND-0830 · 保留 | 请重试；也可以把要求描述得更具体。 | 请重试；也可以把要求描述得更具体。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:43` |
| AND-0831 · 保留 | 模型返回的内容不完整。 | 模型返回的内容不完整。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:44` |
| AND-0832 · 保留 | 请缩小本次内容范围后重试。 | 请缩小本次内容范围后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:44` |
| AND-0833 · 保留 | 模型返回了空结果。 | 模型返回了空结果。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:45` |
| AND-0834 · 保留 | 请稍后重试。 | 请稍后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:45`<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:50`<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:69`<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:70`<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:71` |
| AND-0835 · 保留 | 模型返回的内容超出了本次处理范围。 | 模型返回的内容超出了本次处理范围。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:46` |
| AND-0836 · 保留 | 请缩小主题或要求后重试。 | 请缩小主题或要求后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:46` |
| AND-0837 · 保留 | 星球的结构、题目或引用未通过检查。 | 星球的结构、题目或引用未通过检查。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:47` |
| AND-0838 · 保留 | 请补充具体学习范围后重试。 | 请补充具体学习范围后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:47` |
| AND-0839 · 保留 | 新题目的结构、答案或引用未通过检查。 | 新题目的结构、答案或引用未通过检查。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:48` |
| AND-0840 · 保留 | 请调整这道题的要求后重试。 | 请调整这道题的要求后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:48` |
| AND-0841 · 保留 | 模型返回的形象设计或引用不完整。 | 模型返回的形象设计或引用不完整。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:49` |
| AND-0842 · 保留 | 请补充主题的外形要求后重试。 | 请补充主题的外形要求后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:49` |
| AND-0843 · 保留 | 联网资料服务未能完成本次检索。 | 联网资料服务未能完成本次检索。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:50` |
| AND-0844 · 保留 | 现有检索资料不足以支持这个主题。 | 现有检索资料不足以支持这个主题。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:51` |
| AND-0845 · 保留 | 请补充语境、别称、具体用法或学习范围。 | 请补充语境、别称、具体用法或学习范围。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:51` |
| AND-0846 · 保留 | 没有取得足够的可用形象资料。 | 没有取得足够的可用形象资料。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:52` |
| AND-0847 · 保留 | 请补充具体角色名或希望表现的外形。 | 请补充具体角色名或希望表现的外形。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:52` |
| AND-0848 · 保留 | 生成内容的答案、解释或依据仍未通过核对。 | 生成内容的答案、解释或依据仍未通过核对。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:53` |
| AND-0849 · 保留 | 请补充学习范围或材料后重试。 | 请补充学习范围或材料后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:53` |
| AND-0850 · 保留 | 生成图片与主题主体、图形或无文字要求不符。 | 生成图片与主题主体、图形或无文字要求不符。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:54` |
| AND-0851 · 保留 | 请重试，或补充主体与外形要求。 | 请重试，或补充主体与外形要求。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:54` |
| AND-0852 · 保留 | 审核结果的格式或证据引用未通过检查。 | 审核结果的格式或证据引用未通过检查。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:55` |
| AND-0853 · 保留 | 请稍后重试；当前内容未获审核通过。 | 请稍后重试；当前内容未获审核通过。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:55`<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:56` |
| AND-0854 · 保留 | 内容核对未能完成。 | 内容核对未能完成。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:56` |
| AND-0855 · 保留 | 这次生成已停止。 | 这次生成已停止。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:57` |
| AND-0856 · 保留 | 需要时可以重新开始。 | 需要时可以重新开始。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:57` |
| AND-0857 · 保留 | 内容已在另一处更新。 | 内容已在另一处更新。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:58` |
| AND-0858 · 保留 | 请刷新后再操作。 | 请刷新后再操作。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:58` |
| AND-0859 · 保留 | 这次提交与已有请求不一致。 | 这次提交与已有请求不一致。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:59` |
| AND-0860 · 保留 | 请刷新后重新提交。 | 请刷新后重新提交。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:59` |
| AND-0861 · 保留 | 预览已过期、被修改或不属于当前账号。 | 预览已过期、被修改或不属于当前账号。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:60` |
| AND-0862 · 保留 | 请重新生成有效预览。 | 请重新生成有效预览。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:60` |
| AND-0863 · 保留 | 所选内容不存在或当前账号无权访问。 | 所选内容不存在或当前账号无权访问。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:61` |
| AND-0864 · 保留 | 请回到星球列表重新选择。 | 请回到星球列表重新选择。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:61` |
| AND-0865 · 保留 | 输入内容的格式或长度不符合要求。 | 输入内容的格式或长度不符合要求。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:62` |
| AND-0866 · 保留 | 请检查输入后重新提交。 | 请检查输入后重新提交。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:62` |
| AND-0867 · 保留 | 本次答案的格式或选项不符合题目要求。 | 本次答案的格式或选项不符合题目要求。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:63` |
| AND-0868 · 保留 | 请检查答案后重新提交。 | 请检查答案后重新提交。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:63` |
| AND-0869 · 保留 | 此星球的作答记录已达到保存上限。 | 此星球的作答记录已达到保存上限。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:64` |
| AND-0870 · 保留 | 请查看已有作答记录。 | 请查看已有作答记录。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:64` |
| AND-0871 · 保留 | 已保存的星球记录未通过完整性检查。 | 已保存的星球记录未通过完整性检查。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:65` |
| AND-0872 · 保留 | 请联系维护者检查这份记录。 | 请联系维护者检查这份记录。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:65` |
| AND-0873 · 保留 | 当前区域的补充练习已达到保存上限。 | 当前区域的补充练习已达到保存上限。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:66` |
| AND-0874 · 保留 | 请先完成已有练习。 | 请先完成已有练习。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:66` |
| AND-0875 · 保留 | 当前星球的修改记录已达到保存上限。 | 当前星球的修改记录已达到保存上限。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:67` |
| AND-0876 · 保留 | 请保留当前星球，另建新的学习范围。 | 请保留当前星球，另建新的学习范围。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:67` |
| AND-0877 · 保留 | 形象生成未完成，服务未返回可确认的具体原因。 | 形象生成未完成，服务未返回可确认的具体原因。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:68` |
| AND-0878 · 保留 | 请稍后重试，或补充外形要求。 | 请稍后重试，或补充外形要求。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:68` |
| AND-0879 · 保留 | 生成未完成，服务未返回可确认的具体原因。 | 生成未完成，服务未返回可确认的具体原因。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:69` |
| AND-0880 · 保留 | 模型回应未完成，服务未返回可确认的具体原因。 | 模型回应未完成，服务未返回可确认的具体原因。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:70` |
| AND-0881 · 保留 | 模型服务返回异常，具体原因尚不能确定。 | 模型服务返回异常，具体原因尚不能确定。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:71` |
| AND-0882 · 保留 | 星球操作未完成，具体原因尚不能确定。 | 星球操作未完成，具体原因尚不能确定。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:72` |
| AND-0883 · 保留 | 请刷新后重试。 | 请刷新后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:72` |
| AND-0884 · 保留 | 资料检索 | 资料检索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:74` |
| AND-0885 · 保留 | 内容生成 | 内容生成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:74` |
| AND-0886 · 保留 | 内容核对 | 内容核对 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:74` |
| AND-0887 · 保留 | 形象资料与设计 | 形象资料与设计 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:74` |
| AND-0888 · 保留 | 形象绘制 | 形象绘制 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:74` |
| AND-0889 · 保留 | 结果整理 | 结果整理 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:74` |
| AND-0890 · 改写 | 手机等待课灵服务响应超时。 | 手机等待太微游服务响应超时。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:96` |
| AND-0891 · 保留 | 输入与原内容已保留，请稍后重试。 | 输入与原内容已保留，请稍后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:96` |
| AND-0892 · 改写 | 手机暂时无法连接课灵服务。 | 手机暂时无法连接太微游服务。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:97` |
| AND-0893 · 保留 | 请检查手机网络后重试。 | 请检查手机网络后重试。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GenerationFailure.kt:97` |
| AND-0894 · 保留 | 本次试用已结束，请重新进入 | 本次试用已结束，请重新进入 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:27` |
| AND-0895 · 保留 | 课程不存在 | 课程不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:81`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:170`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:183`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:249`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:259`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:284`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:376` |
| AND-0896 · 保留 | 请选择当前课程的未完成任务 | 请选择当前课程的未完成任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:82` |
| AND-0897 · 保留 | 图谱已变化，请刷新后重试 | 图谱已变化，请刷新后重试 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:193` |
| AND-0898 · 保留 | 知识点不存在 | 知识点不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:202`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:213` |
| AND-0899 · 保留 | 知识点内容无效 | 知识点内容无效 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:203` |
| AND-0900 · 改写 | 笔记已变化，请重新打开最新内容 | 航记已变化，请重新打开最新内容 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:221` |
| AND-0901 · 改写 | 笔记不存在 | 航记不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:228` |
| AND-0902 · 保留 | 课程或任务已变化，请保留预览并重新计算 | 课程或任务已变化，请保留预览并重新计算 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:247` |
| AND-0903 · 保留 | 预览已过期或包含过去时段，请重新排程 | 预览已过期或包含过去时段，请重新排程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:248` |
| AND-0904 · 保留 | 已确认的约束排程；目标 ${item.objectiveKey.orEmpty()} | 已确认的约束排程；目标 ${item.objectiveKey.orEmpty()} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:250` |
| AND-0905 · 保留 | 任务不存在 | 任务不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:267`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:272`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:302` |
| AND-0906 · 保留 | 当前仅选择《$title》的知识点、资料首片段和学习过程；过程不证明已掌握。 | 当前仅选择《$title》的知识点、资料首片段和学习过程；过程不证明已掌握。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:285` |
| AND-0907 · 保留 | 资料版本 ${material.id}\n内容摘要 SHA256 ${material.contentHash}\n第${span.paragraphIndex + 1}段，原文字元 ${span.startUtf16}–${span.startUtf16 + excerpt.length}\n\n$excerpt | 资料版本 ${material.id}\n内容摘要 SHA256 ${material.contentHash}\n第${span.paragraphIndex + 1}段，原文字元 ${span.startUtf16}–${span.startUtf16 + excerpt.length}\n\n$excerpt | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:289` |
| AND-0908 · 保留 | ${it.objectiveKey}：${it.state}（学习过程状态）${it.review?.let { r -&gt; "；回访 ${r.dueAt}" }.orEmpty()} | ${it.objectiveKey}：${it.state}（学习过程状态）${it.review?.let { r -&gt; "；回访 ${r.dueAt}" }.orEmpty()} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:293` |
| AND-0909 · 保留 | 用户自述解释，非已审核事实：${it.text.take(600)} | 用户自述解释，非已审核事实：${it.text.take(600)} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:294` |
| AND-0910 · 保留 | 本课程目标与伙伴档案 | 本课程目标与伙伴档案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:295` |
| AND-0911 · 保留 | $summary\n$memories\n不能据经验、结晶或单次练习预测成绩。 | $summary\n$memories\n不能据经验、结晶或单次练习预测成绩。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:295` |
| AND-0912 · 保留 | 最近远征 · ${run.objectiveKey} | 最近远征 · ${run.objectiveKey} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:297` |
| AND-0913 · 保留 | 状态 ${run.status} · 模式 ${run.mode} · 已用提示 ${run.hintsUsed}\n最近反馈：${run.feedback?.message ?: "尚未作答"}\n下一步自述：${run.nextStep?.take(600) ?: "尚未确认"}\n这是过程记录，不是 AI 可更改的评价。 | 状态 ${run.status} · 模式 ${run.mode} · 已用提示 ${run.hintsUsed}\n最近反馈：${run.feedback?.message ?: "尚未作答"}\n下一步自述：${run.nextStep?.take(600) ?: "尚未确认"}\n这是过程记录，不是 AI 可更改的评价。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:297` |
| AND-0914 · 保留 | ${task.description}\n${task.status} · ${task.estimatedMinutes} 分钟 | ${task.description}\n${task.status} · ${task.estimatedMinutes} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:302` |
| AND-0915 · 保留 | 未知资料类型 | 未知资料类型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:303` |
| AND-0916 · 保留 | 已截取资料片段 | 已截取资料片段 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:307` |
| AND-0917 · 保留 | 会话不存在 | 会话不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:317` |
| AND-0918 · 保留 | 请先配置这个会话所选厂商的 API Key | 请先配置这个会话所选厂商的 API Key | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:325` |
| AND-0919 · 保留 | 请求编号已用于其他内容，请重新发送 | 请求编号已用于其他内容，请重新发送 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:333` |
| AND-0920 · 保留 | 本次会话仍在生成，请先取消或等待 | 本次会话仍在生成，请先取消或等待 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:336` |
| AND-0921 · 保留 | 资料已变化，请刷新预览 | 资料已变化，请刷新预览 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:337` |
| AND-0922 · 保留 | 游客语义检索请使用聊天所选厂商的向量模型与同一 Key | 游客语义检索请使用聊天所选厂商的向量模型与同一 Key | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:339` |
| AND-0923 · 保留 | 模型请求失败，请检查网络或所选模型后重试。 | 模型请求失败，请检查网络或所选模型后重试。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:357` |
| AND-0924 · 保留 | 已取消本次等待 | 已取消本次等待 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:362` |
| AND-0925 · 保留 | 没有可保存的回答 | 没有可保存的回答 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:369` |
| AND-0926 · 保留 | 计划不存在 | 计划不存在 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:374` |
| AND-0927 · 保留 | 请先添加课程资料 | 请先添加课程资料 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:380` |
| AND-0928 · 保留 | 请先配置 API Key 与模型 | 请先配置 API Key 与模型 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:382` |
| AND-0929 · 保留 | 课程资料已变化，请重新生成计划 | 课程资料已变化，请重新生成计划 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:396` |
| AND-0930 · 保留 | 规划失败，请检查模型配置和资料后重试。 | 规划失败，请检查模型配置和资料后重试。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:399` |
| AND-0931 · 保留 | 请先等待计划生成成功 | 请先等待计划生成成功 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:405` |
| AND-0932 · 保留 | 计划日期已过期，请重新生成 | 计划日期已过期，请重新生成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:408` |
| AND-0933 · 保留 | 课程资料已变化，请重新生成并核对计划 | 课程资料已变化，请重新生成并核对计划 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:409` |
| AND-0934 · 保留 | 已取消本次等待，目标已保留 | 已取消本次等待，目标已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:418` |
| AND-0935 · 保留 | 请填写标题和 1–1440 分钟的预计时长 | 请填写标题和 1–1440 分钟的预计时长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/network/WorkspaceApi.kt:37` |

### 数据与旧本地状态（按消费点确认）

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0001 · 保留 | 登录响应不完整，请重试 | 登录响应不完整，请重试 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/AuthRepository.kt:103`<br>`apps/android/app/src/main/java/com/keling/app/data/AuthRepository.kt:129` |
| AND-0002 · 保留 | 星际园丁 | 星际园丁 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:96`<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:23`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:356`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:51`<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:299` |
| AND-0003 · 保留 | 本地数据读取失败，已保留原始数据，请勿清除应用数据 | 本地数据读取失败，已保留原始数据，请勿清除应用数据 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:340`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:406`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:482`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:557`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:617`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:680`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:707`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:737`<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:764` |
| AND-0004 · 保留 | 番茄钟设置读取失败，已保留原始数据 | 番茄钟设置读取失败，已保留原始数据 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:791` |
| AND-0005 · 改写 | 笔记附件索引读取失败，已保留原始数据 | 航记附件索引读取失败，已保留原始数据 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/data/DataRepository.kt:818` |
| AND-0006 · 保留 | 精疲力尽 | 精疲力尽 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:25` |
| AND-0007 · 保留 | 疲惫 | 疲惫 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:26` |
| AND-0008 · 保留 | 精力不足 | 精力不足 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:27` |
| AND-0009 · 保留 | 一般 | 一般 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:28`<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:45`<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:62` |
| AND-0010 · 保留 | 精力充沛 | 精力充沛 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:29` |
| AND-0011 · 保留 | 精力旺盛 | 精力旺盛 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:30` |
| AND-0012 · 保留 | 很糟糕 | 很糟糕 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:43` |
| AND-0013 · 保留 | 不太好 | 不太好 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:44` |
| AND-0014 · 保留 | 还不错 | 还不错 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:46` |
| AND-0015 · 保留 | 很棒 | 很棒 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:47` |
| AND-0016 · 保留 | 深度专注 | 深度专注 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:60` |
| AND-0017 · 保留 | 进入心流状态，效率极高 | 进入心流状态，效率极高 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:60` |
| AND-0018 · 保留 | 专注 | 专注 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:61` |
| AND-0019 · 保留 | 注意力集中，效率良好 | 注意力集中，效率良好 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:61` |
| AND-0020 · 保留 | 正常学习状态 | 正常学习状态 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:62` |
| AND-0021 · 保留 | 分心 | 分心 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:63` |
| AND-0022 · 保留 | 注意力不集中 | 注意力不集中 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:63` |
| AND-0023 · 保留 | 难以专注 | 难以专注 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:64` |
| AND-0024 · 保留 | 无法集中注意力 | 无法集中注意力 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:64` |
| AND-0025 · 保留 | 暂无数据 | 暂无数据 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:431`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:555`（历史页面候选（未证明当前路由调用）） |
| AND-0026 · 保留 | 今日学习状态： | 今日学习状态： | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:475` |
| AND-0027 · 保留 | 非常高效！ | 非常高效！ | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:478` |
| AND-0028 · 保留 | 效率不错。 | 效率不错。 | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:479` |
| AND-0029 · 保留 | 效率一般。 | 效率一般。 | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:480` |
| AND-0030 · 保留 | 效率有待提升。 | 效率有待提升。 | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:481` |
| AND-0031 · 保留 | \n\n精力：${(energy / 6 * 100).toInt()}% | \n\n精力：${(energy / 6 * 100).toInt()}% | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:484` |
| AND-0032 · 保留 | \n心情：${(mood / 5 * 100).toInt()}% | \n心情：${(mood / 5 * 100).toInt()}% | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:485` |
| AND-0033 · 保留 | \n专注：${(focus * 100).toInt()}% | \n专注：${(focus * 100).toInt()}% | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:486` |
| AND-0034 · 保留 | 点、 | 点、 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:500`<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:662` |
| AND-0035 · 保留 | 建议在${hourStr}点安排重要学习任务 | 建议在${hourStr}点安排重要学习任务 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:501` |
| AND-0036 · 保留 | 心情不太好的时候，可以尝试轻松的学习任务 | 心情不太好的时候，可以尝试轻松的学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:506` |
| AND-0037 · 保留 | 专注力不足，建议减少干扰源，使用番茄钟 | 专注力不足，建议减少干扰源，使用番茄钟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:511` |
| AND-0038 · 保留 | 专注力很好！保持这个状态 | 专注力很好！保持这个状态 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:513` |
| AND-0039 · 保留 | 状态极佳！趁热打铁，冲！ | 状态极佳！趁热打铁，冲！ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:521` |
| AND-0040 · 保留 | 专注力不错，继续保持！ | 专注力不错，继续保持！ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:522` |
| AND-0041 · 保留 | 心情不太好？休息一下，明天又是新的一天。 | 心情不太好？休息一下，明天又是新的一天。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:523` |
| AND-0042 · 保留 | 有点分心？试试5分钟冥想，重新聚焦。 | 有点分心？试试5分钟冥想，重新聚焦。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:524` |
| AND-0043 · 保留 | 稳扎稳打，每一步都是进步！ | 稳扎稳打，每一步都是进步！ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:525` |
| AND-0044 · 保留 | 最佳学习时段：${hourStr}点 | 最佳学习时段：${hourStr}点 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:663` |
| AND-0045 · 保留 | 建议每次学习${optimalSessionLength}分钟 | 建议每次学习${optimalSessionLength}分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:666` |
| AND-0046 · 保留 | 建议使用番茄钟提升专注力 | 建议使用番茄钟提升专注力 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:669` |
| AND-0047 · 保留 | 多学习几次以获取个性化建议 | 多学习几次以获取个性化建议 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:696` |
| AND-0048 · 保留 | 晨型学者 | 晨型学者 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:705` |
| AND-0049 · 保留 | 早起学习效率最高，适合安排重要任务 | 早起学习效率最高，适合安排重要任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:705` |
| AND-0050 · 保留 | 夜猫学霸 | 夜猫学霸 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:706` |
| AND-0051 · 保留 | 晚上学习效率更高，可以适当调整作息 | 晚上学习效率更高，可以适当调整作息 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:706` |
| AND-0052 · 保留 | 深度潜入者 | 深度潜入者 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:707` |
| AND-0053 · 保留 | 喜欢长时间沉浸学习，适合研究型任务 | 喜欢长时间沉浸学习，适合研究型任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:707` |
| AND-0054 · 保留 | 短跑选手 | 短跑选手 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:708` |
| AND-0055 · 保留 | 适合短时高效学习，建议使用番茄钟 | 适合短时高效学习，建议使用番茄钟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:708` |
| AND-0056 · 保留 | 均衡学习者 | 均衡学习者 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:709` |
| AND-0057 · 保留 | 适应性强，可以灵活安排学习时间 | 适应性强，可以灵活安排学习时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/LearningStateTracker.kt:709` |
| AND-0058 · 保留 | 本次试用已结束 | 本次试用已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/MemoryPreferences.kt:17`<br>`apps/android/app/src/main/java/com/keling/app/data/MemoryPreferences.kt:19`<br>`apps/android/app/src/main/java/com/keling/app/network/GuestWorkspace.kt:48`（接口反馈与内置游客数据） |
| AND-0059 · 保留 | 考前冲刺 | 考前冲刺 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:227` |
| AND-0060 · 保留 | 考试前集中复习，重点突破 | 考试前集中复习，重点突破 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:228` |
| AND-0061 · 保留 | 日常复习 | 日常复习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:237` |
| AND-0062 · 保留 | 每日知识巩固，保持记忆 | 每日知识巩固，保持记忆 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:238` |
| AND-0063 · 保留 | 快速练习 | 快速练习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:247` |
| AND-0064 · 保留 | 短时间高效刷题 | 短时间高效刷题 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:248` |
| AND-0065 · 保留 | 深度学习 | 深度学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:257` |
| AND-0066 · 保留 | 深入理解概念，攻克难点 | 深入理解概念，攻克难点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:258` |
| AND-0067 · 保留 | 间隔复习 | 间隔复习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:267` |
| AND-0068 · 保留 | 基于遗忘曲线的科学复习 | 基于遗忘曲线的科学复习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:268` |
| AND-0069 · 保留 | 作业任务 | 作业任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:277` |
| AND-0070 · 保留 | 完成课后作业 | 完成课后作业 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:278` |
| AND-0071 · 保留 | 初学者 | 初学者 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:459` |
| AND-0072 · 保留 | 完成第一个学习任务 | 完成第一个学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:460` |
| AND-0073 · 保留 | 完成1个任务 | 完成1个任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:463` |
| AND-0074 · 保留 | 任务达人 | 任务达人 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:468` |
| AND-0075 · 保留 | 累计完成10个学习任务 | 累计完成10个学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:469` |
| AND-0076 · 保留 | 累计完成10个任务 | 累计完成10个任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:472` |
| AND-0077 · 保留 | 任务大师 | 任务大师 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:478` |
| AND-0078 · 保留 | 累计完成50个学习任务 | 累计完成50个学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:479` |
| AND-0079 · 保留 | 累计完成50个任务 | 累计完成50个任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:482` |
| AND-0080 · 保留 | 星际探索者 | 星际探索者 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:489` |
| AND-0081 · 保留 | 创建第一颗知识星球 | 创建第一颗知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:490` |
| AND-0082 · 保留 | 创建1个课程 | 创建1个课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:493` |
| AND-0083 · 保留 | 知识精通 | 知识精通 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:498` |
| AND-0084 · 保留 | 将任意课程掌握度提升到80%以上 | 将任意课程掌握度提升到80%以上 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:499` |
| AND-0085 · 保留 | 单课程掌握度≥80% | 单课程掌握度≥80% | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:502` |
| AND-0086 · 保留 | 坚持三天 | 坚持三天 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:509` |
| AND-0087 · 保留 | 连续学习3天 | 连续学习3天 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:510`<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:513` |
| AND-0088 · 保留 | 周周坚持 | 周周坚持 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:519` |
| AND-0089 · 保留 | 连续学习7天 | 连续学习7天 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:520`<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:523` |
| AND-0090 · 保留 | 月度之星 | 月度之星 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:530` |
| AND-0091 · 保留 | 连续学习30天 | 连续学习30天 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:531`<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:534` |
| AND-0092 · 保留 | 知识收集者 | 知识收集者 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:541` |
| AND-0093 · 保留 | 解锁10个知识点 | 解锁10个知识点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:542` |
| AND-0094 · 保留 | 解锁10个知识节点 | 解锁10个知识节点 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:545` |
| AND-0095 · 改写 | 笔记达人 | 航记达人 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:551` |
| AND-0096 · 改写 | 创建5篇学习笔记 | 创建5篇学习航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:552` |
| AND-0097 · 改写 | 创建5篇笔记 | 创建5篇航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:555` |
| AND-0098 · 保留 | 周学习达人 | 周学习达人 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:597` |
| AND-0099 · 保留 | 本周累计学习300分钟 | 本周累计学习300分钟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:598` |
| AND-0100 · 保留 | 任务收割机 | 任务收割机 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:607` |
| AND-0101 · 保留 | 本周完成10个任务 | 本周完成10个任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:608` |
| AND-0102 · 改写 | 笔记狂人 | 航记狂人 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:617` |
| AND-0103 · 改写 | 本周创建3篇笔记 | 本周创建3篇航记 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/Models.kt:618` |
| AND-0104 · 保留 | 翡翠书环 | 翡翠书环 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0105 · 保留 | 珊瑚火山 | 珊瑚火山 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0106 · 保留 | 极光冰晶 | 极光冰晶 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0107 · 保留 | 琥珀沙丘 | 琥珀沙丘 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0108 · 保留 | 云海雷霆 | 云海雷霆 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0109 · 保留 | 深海潮汐 | 深海潮汐 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0110 · 保留 | 苔原花园 | 苔原花园 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0111 · 保留 | 紫晶洞窟 | 紫晶洞窟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0112 · 保留 | 机械星核 | 机械星核 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0113 · 保留 | 银月陨坑 | 银月陨坑 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:9` |
| AND-0114 · 保留 | 请选择十款星球中的一种 | 请选择十款星球中的一种 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:11` |
| AND-0115 · 保留 | 经典星球 | 经典星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/data/PlanetStyles.kt:12` |
| AND-1933 · 保留 | 服务器未返回用户信息 | 服务器未返回用户信息 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:263` |
| AND-1934 · 保留 | 账号不匹配，请重新登录 | 账号不匹配，请重新登录 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:264` |
| AND-1935 · 保留 | 服务器未返回课程列表 | 服务器未返回课程列表 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:266` |
| AND-1936 · 保留 | 服务器未返回任务列表 | 服务器未返回任务列表 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:268` |
| AND-1937 · 保留 | 暂时无法连接服务器，本地数据已保留 | 暂时无法连接服务器，本地数据已保留 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:277` |
| AND-1938 · 保留 | ${finalName}的知识体系 | ${finalName}的知识体系 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:828` |
| AND-1939 · 保留 | 建议重点关注「${weakPoints.first()}」的复习 | 建议重点关注「${weakPoints.first()}」的复习 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1242` |
| AND-1940 · 保留 | 本周学习时长较少，建议增加学习时间 | 本周学习时长较少，建议增加学习时间 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1245` |
| AND-1941 · 保留 | 可以尝试分解大任务，提高完成效率 | 可以尝试分解大任务，提高完成效率 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1248` |
| AND-1942 · 保留 | 保持良好的学习习惯，继续加油！ | 保持良好的学习习惯，继续加油！ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1251` |
| AND-1943 · 保留 | 本周学习非常勤奋！累计学习${minutes / 60}小时，保持了高效的学习节奏。 | 本周学习非常勤奋！累计学习${minutes / 60}小时，保持了高效的学习节奏。 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1278` |
| AND-1944 · 保留 | 本周学习表现良好，完成了${tasks}个任务，继续保持这个势头！ | 本周学习表现良好，完成了${tasks}个任务，继续保持这个势头！ | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1279` |
| AND-1945 · 保留 | 本周有所进步，建议合理安排时间，提高学习效率。 | 本周有所进步，建议合理安排时间，提高学习效率。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1280` |
| AND-1946 · 保留 | 本周学习时间较少，可以尝试制定更具体的学习计划哦~ | 本周学习时间较少，可以尝试制定更具体的学习计划哦~ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1281` |
| AND-1947 · 保留 | ${course.name}·复习提醒 | ${course.name}·复习提醒 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1411` |
| AND-1948 · 保留 | 距离上次学习已${daysSinceLastStudy}天，该复习啦！ | 距离上次学习已${daysSinceLastStudy}天，该复习啦！ | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1412` |
| AND-1949 · 保留 | 根据遗忘曲线，现在是最佳复习时机 | 根据遗忘曲线，现在是最佳复习时机 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1417` |
| AND-1950 · 保留 | ${course.name}·加强训练 | ${course.name}·加强训练 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1429` |
| AND-1951 · 保留 | 历史自评${(course.masteryLevel * 100).toInt()}%，需要重点学习 | 历史自评${(course.masteryLevel * 100).toInt()}%，需要重点学习 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1430` |
| AND-1952 · 保留 | 历史自评较低，建议重点突破 | 历史自评较低，建议重点突破 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1435` |
| AND-1953 · 保留 | ${course.name}·课前预习 | ${course.name}·课前预习 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1454` |
| AND-1954 · 保留 | 还有${hoursBeforeClass}小时上课，快速预习一下 | 还有${hoursBeforeClass}小时上课，快速预习一下 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1455` |
| AND-1955 · 保留 | 即将上课，预习效果更好 | 即将上课，预习效果更好 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1460` |
| AND-1956 · 保留 | ${course.name}·考前冲刺 | ${course.name}·考前冲刺 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1474` |
| AND-1957 · 保留 | 距离考试还有${daysUntilExam}天 | 距离考试还有${daysUntilExam}天 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1475` |
| AND-1958 · 保留 | 考试临近，建议集中复习 | 考试临近，建议集中复习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1480` |
| AND-1959 · 保留 | 学习路径：${targetNode.name} | 学习路径：${targetNode.name} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1776` |
| AND-1960 · 保留 | 从基础到${targetNode.name}的学习路径 | 从基础到${targetNode.name}的学习路径 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:1777` |

### 历史函数候选（未证明当前路由调用）

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-0630 · 改写 | 我的知识星球 | 我的星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:787` |
| AND-0631 · 保留 | 查看全部 | 查看全部 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:788`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:817`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/profile/PastoralProfileScreen.kt:679`（旧本地空间可达页面） |
| AND-0632 · 保留 | 快捷入口 | 快捷入口 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:806`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:989`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1886`（旧本地空间可达页面） |
| AND-0633 · 改写 | 今日培育计划 | 今日任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:816`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:171`（旧本地空间可达页面） |
| AND-0634 · 保留 |  星际园丁 |  星际园丁 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:897` |
| AND-0635 · 改写 | 恒星引擎在线 | 重明与你同行 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:996` |
| AND-0636 · 保留 | $pendingTasks 个任务待处理 | $pendingTasks 个任务待处理 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1002` |
| AND-0637 · 保留 | 随时为你提供学习建议 | 随时为你提供学习建议 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1003` |
| AND-0638 · 保留 | 还没有知识星球 | 还没有知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1069`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1984` |
| AND-0639 · 保留 | 暂无课程 | 暂无课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1075`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1985`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:635`（旧本地空间可达页面） |
| AND-0640 · 改写 | 培育温室 | 星图 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1123`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1950`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2318`（旧本地空间可达页面及其辅助） |
| AND-0641 · 改写 | 赏金任务 | 任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1129`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2583`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:476`（共享组件（按调用入口确认可达性）） |
| AND-0642 · 改写 | 智慧圣殿 | 知识资料（待开放） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1135`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3128`（旧本地空间可达页面及其辅助） |
| AND-0643 · 改写 | 协作星云 | 协作空间（待开放） | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1141`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3139`（旧本地空间可达页面及其辅助） |
| AND-0644 · 改写 | 今日暂无培育计划 | 今天还没有学习任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1169`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1172`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:2061`（旧本地空间可达页面） |
| AND-0645 · 保留 | 生成学习计划 | 生成学习计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1175`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2628` |
| AND-0646 · 保留 | 周一 | 周一 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1228`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3155`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:423`（共享组件（按调用入口确认可达性）） |
| AND-0647 · 保留 | 周二 | 周二 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1228`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3155`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:423`（共享组件（按调用入口确认可达性）） |
| AND-0648 · 保留 | 周三 | 周三 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1228`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3155`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:423`（共享组件（按调用入口确认可达性）） |
| AND-0649 · 保留 | 周四 | 周四 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1228`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3155`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:423`（共享组件（按调用入口确认可达性）） |
| AND-0650 · 保留 | 周五 | 周五 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1228`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3155`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:423`（共享组件（按调用入口确认可达性）） |
| AND-0651 · 保留 | 周六 | 周六 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1228`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3155`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:423`（共享组件（按调用入口确认可达性）） |
| AND-0652 · 保留 | 周日 | 周日 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1228`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3155`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:423`（共享组件（按调用入口确认可达性）） |
| AND-0653 · 保留 | 课程表 | 课程表 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1275`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3203`（旧本地空间可达页面及其辅助） |
| AND-0654 · 保留 | 周? | 周? | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1281` |
| AND-0655 · 保留 | 编辑 | 编辑 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1289`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2198`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:571`（旧本地空间可达页面） |
| AND-0656 · 保留 | 今日暂无课程安排 ✨ | 今日暂无课程安排 ✨ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1309` |
| AND-0657 · 保留 | 已结束 | 已结束 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1318` |
| AND-0658 · 保留 | 即将开始 | 即将开始 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1342` |
| AND-0659 · 保留 | 星球形象 | 星球形象 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1582` |
| AND-0660 · 保留 | 随机 | 随机 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1610`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CourseCreationWizard.kt:674`（共享组件（按调用入口确认可达性）） |
| AND-0661 · 保留 | 历史自评 ${(course.masteryLevel * 100).toInt()}% | 历史自评 ${(course.masteryLevel * 100).toInt()}% | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1692`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2188`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2348`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Cards.kt:244`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/greenhouse/GameGreenhouseScreen.kt:493`（旧本地空间可达页面） |
| AND-0662 · 保留 | ${task.estimatedMinutes}分钟 · 状态与时长记录 | ${task.estimatedMinutes}分钟 · 状态与时长记录 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1819` |
| AND-0663 · 保留 | 已完成 | 已完成 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1846`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Cards.kt:343`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/CheckInDialog.kt:342`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:769`（旧本地空间可达页面） |
| AND-0664 · 保留 | ＋ 新建 | ＋ 新建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1959` |
| AND-0665 · 保留 | 课程 | 课程 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1972`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/Navigation.kt:67`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:114`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:117`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:138`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:161`（当前主流程页面或状态） |
| AND-0666 · 保留 | 和AI聊聊 | 和AI聊聊 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:1988` |
| AND-0667 · 保留 | 新建知识星球 | 新建知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2052` |
| AND-0668 · 保留 | 编辑知识星球 | 编辑知识星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2052` |
| AND-0669 · 保留 | 为你的学习之旅创建一颗专属星球 | 为你的学习之旅创建一颗专属星球 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2058` |
| AND-0670 · 保留 | 输入星球名称，如「高等数学」 | 输入星球名称，如「高等数学」 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2074` |
| AND-0671 · 保留 | 保存 | 保存 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2092`<br>`apps/android/app/src/main/java/com/keling/app/ui/components/KnowledgeNodeEditDialog.kt:222`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/components/TaskCreationDialog.kt:192`（共享组件（按调用入口确认可达性））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:292`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/notes/PastoralNotesScreen.kt:657`（旧本地空间可达页面） |
| AND-0672 · 保留 | 相关任务 | 相关任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2206` |
| AND-0689 · 保留 | 待完成 | 待完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2598`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2614`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:36`（当前主流程页面或状态） |
| AND-0690 · 保留 | 已完成 | 已完成 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2605`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2614`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2836`（旧本地空间可达页面及其辅助）<br>`apps/android/app/src/main/java/com/keling/app/planet/PlanetWorkPanel.kt:95`（当前主流程与共用状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:33`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:459`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:604`（旧本地空间可达页面） |
| AND-0691 · 保留 | 全部 | 全部 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2614`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:361`（历史页面候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:152`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:174`（旧本地空间可达页面） |
| AND-0692 · 保留 | 没有待完成的任务 | 没有待完成的任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2625` |
| AND-0693 · 保留 | 还没有完成的任务 | 还没有完成的任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2626` |
| AND-0694 · 保留 | 暂无任务 | 暂无任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2627`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudAgentScreen.kt:152`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/agent/CloudWorkspaceScreen.kt:197`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/tasks/PastoralTasksScreen.kt:933`（旧本地空间可达页面） |
| AND-0695 · 保留 | 切换其他筛选条件看看 | 切换其他筛选条件看看 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:2629` |
| AND-0723 · 保留 | 历史自评 ${(mastery * 100).toInt()}% | 历史自评 ${(mastery * 100).toInt()}% | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3701` |
| AND-0724 · 保留 | 今天想学什么？ | 今天想学什么？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3757`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:102`（历史页面候选（未证明当前路由调用）） |
| AND-0725 · 保留 | 【用户画像】 | 【用户画像】 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3804` |
| AND-0726 · 保留 |   姓名: ${user.name}, 等级: Lv.${user.level} |   姓名: ${user.name}, 等级: Lv.${user.level} | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3805` |
| AND-0727 · 保留 |   能量: ${user.energy}⚡ 结晶: ${user.crystals}💎 |   能量: ${user.energy}⚡ 结晶: ${user.crystals}💎 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3806` |
| AND-0728 · 保留 | 【今日状态】 | 【今日状态】 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3809` |
| AND-0729 · 保留 |   待办任务: ${pending.size}个 |   待办任务: ${pending.size}个 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3811` |
| AND-0730 · 保留 |   优先:  |   优先:  | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3813` |
| AND-0731 · 保留 | 【今日课表】 | 【今日课表】 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3822` |
| AND-0732 · 保留 | 【薄弱点】 | 【薄弱点】 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3831` |
| AND-0733 · 改写 | 恒星引擎 | 重明 · AI 伙伴 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3915`<br>`apps/android/app/src/main/java/com/keling/app/viewmodel/AppViewModel.kt:815`（数据与旧本地状态（按消费点确认）） |
| AND-0734 · 保留 | 思考中... | 思考中... | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3921`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:410`（历史页面候选（未证明当前路由调用）） |
| AND-0735 · 保留 | 在线 | 在线 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3921` |
| AND-0736 · 保留 | AI 为你设计了一个学习任务草案 | AI 为你设计了一个学习任务草案 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3971` |
| AND-0737 · 保留 | 添加此任务？ | 添加此任务？ | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3978` |
| AND-0738 · 保留 | 已取消添加 | 已取消添加 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3992`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:224`（历史页面候选（未证明当前路由调用）） |
| AND-0739 · 保留 | 暂不创建 | 暂不创建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:3998`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:518`（历史页面候选（未证明当前路由调用）） |
| AND-0740 · 保留 | 确认创建任务 | 确认创建任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4013` |
| AND-0741 · 改写 | 知识图谱已更新（${courseName}） | 知识星图已更新（${courseName}） | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4038` |
| AND-0742 · 保留 | 当前还没有任何知识节点。 | 当前还没有任何知识节点。 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4047` |
| AND-0743 · 保留 | 关键节点预览： | 关键节点预览： | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4053` |
| AND-0744 · 保留 | • ${node.name}（历史自评 ${(node.masteryLevel * 100).toInt()}%） | • ${node.name}（历史自评 ${(node.masteryLevel * 100).toInt()}%） | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4061`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:583`（历史页面候选（未证明当前路由调用）） |
| AND-0745 · 保留 | 打开图谱 | 打开图谱 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4079`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:597`（历史页面候选（未证明当前路由调用）） |
| AND-0746 · 保留 | 定位到卡片 | 定位到卡片 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4090` |
| AND-0747 · 保留 | 今天怎么学 | 今天怎么学 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4107`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:258`（历史页面候选（未证明当前路由调用）） |
| AND-0748 · 保留 | 我哪里薄弱 | 我哪里薄弱 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4107`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:258`（历史页面候选（未证明当前路由调用）） |
| AND-0749 · 保留 | 提醒我复习 | 提醒我复习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4107`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:258`（历史页面候选（未证明当前路由调用）） |
| AND-0750 · 保留 | 高数怎么学 | 高数怎么学 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4107` |
| AND-0751 · 保留 | 用户 | 用户 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4125`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4188`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4229` |
| AND-0752 · 保留 | \n\n【对话历史】\n | \n\n【对话历史】\n | 系统提供的提问/生成提示<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4131`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4194`<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4235` |
| AND-0753 · 保留 | 输入消息... | 输入消息... | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4159` |
| AND-0754 · 保留 | 发送 | 发送 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4252`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/ModelAccessPanel.kt:104`（当前主流程页面或状态）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:653`（历史页面候选（未证明当前路由调用））<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/StellarAssistantScreen.kt:133`（当前主流程页面或状态） |
| AND-0755 · 保留 | 连接失败，请检查网络。 | 连接失败，请检查网络。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4366` |
| AND-0756 · 保留 | 📋 学习计划 | 📋 学习计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4415` |
| AND-0757 · 保留 | 📊 分析报告 | 📊 分析报告 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4416` |
| AND-0758 · 保留 | 🔄 复习提醒 | 🔄 复习提醒 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4417` |
| AND-0759 · 保留 | 💡 知识讲解 | 💡 知识讲解 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4418` |
| AND-0760 · 保留 | ⚠️ 提示 | ⚠️ 提示 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/MainActivity.kt:4419` |

### 历史页面候选（未证明当前路由调用）

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-1482 · 保留 | 成就殿堂 | 成就殿堂 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:169` |
| AND-1483 · 保留 | $unlockedCount / $totalCount 已解锁 | $unlockedCount / $totalCount 已解锁 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:175` |
| AND-1484 · 保留 | 成就 | 成就 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:260` |
| AND-1485 · 保留 | 成就收集进度 | 成就收集进度 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:270` |
| AND-1486 · 保留 | 已解锁 | 已解锁 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:314` |
| AND-1487 · 保留 | 学习 | 学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:589` |
| AND-1488 · 保留 | 坚持 | 坚持 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:590` |
| AND-1489 · 保留 | 探索 | 探索 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:591` |
| AND-1490 · 保留 | 社交 | 社交 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:592` |
| AND-1491 · 保留 | 精通 | 精通 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/achievements/PastoralAchievementsScreen.kt:593` |
| AND-1695 · 保留 | 帮我制定计划 | 帮我制定计划 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:258` |
| AND-1696 · 保留 | 星球精灵 | 星球精灵 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:382`<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:624`（旧本地空间可达页面）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/home/PastoralHomeScreen.kt:1564`（旧本地空间可达页面） |
| AND-1697 · 保留 | 星球精灵 | 星球精灵 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:394` |
| AND-1698 · 保留 | 待添加任务 | 待添加任务 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:506` |
| AND-1699 · 保留 | 确认创建 | 确认创建 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:528` |
| AND-1700 · 改写 | ✿ 知识图谱已更新（${courseName}） | ✿ 知识星图已更新（${courseName}） | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:566` |
| AND-1701 · 保留 | 和精灵聊聊... | 和精灵聊聊... | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:625` |
| AND-1702 · 保留 | 请求失败，请重试。 | 请求失败，请重试。 | 异常与恢复提示<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/ai/PastoralAIScreen.kt:766` |
| AND-1858 · 保留 | 正在分析您的学习数据... | 正在分析您的学习数据... | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:97` |
| AND-1859 · 保留 | 优势领域 | 优势领域 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:109` |
| AND-1860 · 保留 | 待提升领域 | 待提升领域 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:117` |
| AND-1861 · 保留 | 学习建议 | 学习建议 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:125` |
| AND-1862 · 保留 | 报告 | 报告 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:254` |
| AND-1863 · 保留 | 本周学习报告 | 本周学习报告 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:264` |
| AND-1864 · 保留 | 分钟 | 分钟 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:293` |
| AND-1865 · 保留 | 本周学习 | 本周学习 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:294` |
| AND-1866 · 保留 | 个 | 个 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:300` |
| AND-1867 · 保留 | 亮点 | 亮点 | 图像/控件替代文本<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:416` |
| AND-1868 · 保留 | 学习概况 · 规则分析 | 学习概况 · 规则分析 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:426` |
| AND-1869 · 保留 | 学习数据详情 | 学习数据详情 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:464` |
| AND-1870 · 保留 | 本周学习时长 | 本周学习时长 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:474` |
| AND-1871 · 保留 | ${report?.totalStudyMinutes ?: 0} 分钟 | ${report?.totalStudyMinutes ?: 0} 分钟 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:475` |
| AND-1872 · 保留 | 完成任务数 | 完成任务数 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:478` |
| AND-1873 · 保留 | ${report?.completedTasks ?: 0} 个 | ${report?.completedTasks ?: 0} 个 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:479` |
| AND-1874 · 保留 | 学习课程数 | 学习课程数 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:482` |
| AND-1875 · 保留 | ${report?.coursesStudied ?: 0} 门 | ${report?.coursesStudied ?: 0} 门 | 动态模板（保留变量与格式）<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:483` |
| AND-1876 · 保留 | 平均历史自评 | 平均历史自评 | 静态显示文案<br>`apps/android/app/src/main/java/com/keling/app/ui/screens/report/PastoralStudyReportScreen.kt:486` |

### 安装名/桌面/系统设置

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-1961 · 改写 | 课灵 | 太微游 | Android 系统显示名<br>`apps/android/app/src/main/res/values/strings.xml:2` |

### 当前资料流程

| ID / 处理 | 原文 | 完整建议文本 | 类型与源定位 |
| --- | --- | --- | --- |
| AND-1962 · 保留 | Markdown | Markdown | 显示格式名称<br>`apps/android/app/src/main/java/com/keling/app/expedition/LearningMaterialsScreen.kt:90` |

