# 4.6.3 正式入口 · 学习配图只读验收

正式版本 `4.6.3-visual-rc1`，release `7713796683810573258`，template `8af411f2454eb33485d789647613be1a427cdc9c`，source `0fb4260e9d642ec35967c2b08e9345c19fc26762`。入口为 [课灵正式应用](https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg)，主脚本 `index-CoZtWM9T.js`。

这组直接使用正式账号与真实服务返回，没有模拟响应或模型调用。除正常登录外，业务写请求为 0，未启动、暂停或结束账号计时，未提交作答、教学、文件或生成。首次完整检查和教学取图补拍共 175 个 API 响应，均为 200；没有请求失败、静态资源失败或 JavaScript 错误。浏览器均已关闭。

## 双视口实际画面

| 检查对象 | 1440 × 1000 | 390 × 844 |
| --- | --- | --- |
| 星舰记录仪文案与时钟星芽 | [桌面](production-recorder-desktop.png) | [手机](production-recorder-mobile.png) |
| 学习导航／探索练习／教星芽三图 | [桌面](production-learning-navigation-desktop.png) | [手机](production-learning-navigation-mobile.png) |
| 练习标题与笔记星芽 | [桌面](production-practice-desktop.png) | [手机](production-practice-mobile.png) |
| 教学标题与读书星芽、已保存教学记录 | [桌面](production-teaching-ready-desktop.png) | [手机](production-teaching-ready-mobile.png) |

全部为完整视口截图，逐张查看，无横向溢出。图集实际为 `/stellar/title_mascots.webp`，解码尺寸 1254 × 1254，三阶段分别使用 voyage／notes／ai 单元。旧奶龙题目中已有勾选来自原保存作答，本次未选择或提交；既有内容的事实质量不属于本次配图验收。

账号当前没有进行中的记录仪，因此正式截图展示未开启状态。学习中读书星芽、暂停／继续／保存行为在上级目录的隔离测试中验证，本次未为取图改变真实时长。

## 保护数据核对

固定课程 `3f2c3552-bfc0-45d7-aea6-0169be8e1d50` 仍为 1 / 3 节点点亮，累计 `208471 ms`（3 分 28.471 秒，主统计 3 整分钟）。课程、当前节点与掌握投影与先前 4.6.1 真实基线一致；原正向教学档案仍为 v9／demonstrated，反向档案仍为 v7／insufficient_evidence。当前旧奶龙星球完整 canonical hash 仍为 `2c7d171c8000d1d4561282caf10729ce0c60740350d6929f06082ae0e477ef9e`。所有对象在每次检查前后均保持不变。

[主证据](evidence.json)与[教学稳定回读证据](teaching-ready-evidence.json)保留请求路径／状态和 canonical SHA256，不含凭据、token 或完整私有记录。[manifest](manifest.json)记录发布标识与文件摘要。首轮两张教学截图取到「正在打开教学记录」，仍保留供追溯；最终应使用上表 ready 图。第一次定向补拍未切换手机视口，随后仅修正取图脚本并重新只读取图，其安全记录路径与 SHA256 收于 manifest，不将该中间画面当作手机证据。

复现使用[主脚本](production-readonly.cjs)和[教学补拍脚本](production-teaching-readonly.cjs)，私有账号与 targets 文件不归档。必须先填真实 release 与版本，再显式设置 `KELING_ALLOW_STUDY_VISUALS_READBACK=1`；脚本会保护性阻止登录以外的写操作，不会为截图自行触发计时或模型。
