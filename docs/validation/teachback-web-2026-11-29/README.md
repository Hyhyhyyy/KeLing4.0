# 教星芽 Web 交互验证 · 2026-11-29

本目录使用明确标记的合成服务响应，验证 Web 状态流转与界面；**不是实际模型效果证明**，也不代表生产部署已完成。

版本：`4.4.0-teachback-rc1`。构建入口：`index-DftG_wWr.js`，功能块：`Planets-Dmx_O9XJ.js`。

## 已验证行为

- 学习导航、探索练习、教星芽三段入口；首页可直接进入教学。
- 学生先讲 → 星芽追问 → 补讲 → 检查复述与新情境 → 教学回看；回看明确列出仍需补讲处，不给掌握分数。
- 教学等待期间可以回到原练习，未提交内容不丢失且仍可编辑；练习未发出任何作答请求。
- 查看讲义、转回学习会记录 `usedNotes`；新一轮重置，已查看状态不会被隐藏。
- 失败保留讲述与阶段，不自动重发；明确重试采用新请求标识。取消也保留原文。
- 资料过期的旧档只读，新建一课先读取最新讲义；较旧版本响应不能覆盖当前会话。
- 390 px 手机宽度没有横向溢出，浏览器无页面异常。

`PlanetPractice.tsx` 没有改动；原出题、作答提交、判定与记录入口保留。独立教学服务只使用 `/learning/v1/teachback`。

## 检查

- `npm run test:web`：104 项通过（原 99 项 + 5 项独立教学服务回归）。
- `npm run build:web`：通过 TypeScript 与 Vite 构建。
- `npm run lint`：0 errors，26 项已有 warnings，见 [lint.log](lint.log)。
- `git diff --check -- apps/web`：通过。
- [完整浏览器断言](evidence.json)；[可复现脚本](verify.cjs)；[SHA-256 清单](manifest.json)。脚本需在仓库根目录、Web 开发服务 `127.0.0.1:5188` 和 Playwright 可用的环境运行；所有模型响应均为脚本内夹具。

## 完整页面画面

- [桌面教学等待](pending-desktop.png)
- [手机追问与补讲](clarify-mobile.png)
- [手机失败保留输入](failure-retains-text-mobile.png)
- [桌面教学回看](review-desktop.png)
- [手机教学回看](review-mobile.png)
- [首页教学入口](home-teaching-entry.png)

以上截图为完整视口或完整页面，没有裁剪拼接。屏幕中的教学文字属于合成夹具，不能作为真实知识结论引用。

## 待生产验证

等待正式发布后，仅在专用测试账号对已有星球提交一次真实首轮讲解，检查追问和证据引用，并把同一教学记录交给 Android 继续补讲与迁移。前后比对完整星球记录哈希，确认原练习记录未变。当前没有为这一步调用模型。
