# 生成恢复入口：Web 隔离验证

本组使用真实本地 React 页面、合成 API 响应，所有非本地请求均被阻止。没有调用实际模型或写入生产数据；截图不作为飞盘生成成功或线上故障的证据。

生成失败保留主题、基础、题量和语境。网络/等待问题进入“星际乱流”，来源与含义不明确进入“黑洞边界”，审核矛盾进入“乱星磁暴”。登录、模型配置和输入错误分别引导至实际入口，不声称补充资料能解决权限问题。重新探索明确重新联网检索；用户链接需服务端实际核验，用户补充不成为权威资料。

- [桌面黑洞入口](sources-recovery-desktop.png)、[390px 黑洞入口](sources-recovery-mobile.png)、[手机补充语境与资料链接](recovery-inputs-mobile.png)
- [实际组件中的新搜索等待状态](new-search-pending-mobile.png)、[桌面磁暴与恢复表单](report-restored-desktop.png)
- [记录失败，输入保留](report-failed-inputs-retained-mobile.png)、[服务端合成确认后的手机提示](report-recorded-mobile.png)、[独立待探索列表](report-recorded-desktop.png)
- [网络乱流](network-turbulence-mobile.png)、[模型配置入口](configuration-action-mobile.png)、[登录入口](login-action-mobile.png)

首次失败→补充语境→重新检索→审核失败→记录失败→幂等重试→记录成功→离页读取→恢复表单的完整行为见 [evidence.json](evidence.json)。合成主链只有 2 次生成与 2 次报告 POST；正在生成/记录时连续点击不增加请求，报告第二次沿用同一 requestId。只有成功响应产生“已记录至星际开发者中控”；失败时不会出现该句。恢复待探索项只回填表单，不自动生成，也不创建课程。游客 key 仅在内存中，退出并重新试用后更换，原列表不串入新空间。

[分支验证](routes-evidence.json) 另覆盖配置/授权入口、可选补充折叠和手工改主题后重试使用新输入。catalog 登录失败不会显示报告按钮。全部截图为完整视口，无裁剪，已逐张查看；手机 390px 无横向溢出。偏好减少动画时，本轮自动定位不平滑滚动。

星球专项 46/46，Web expedition 115/115，TypeScript 与 Vite build 通过；lint 为 0 errors、26 条原有 warnings，本轮文件无新增警告。源码、产物及私有原日志的 SHA-256 见 [manifest.json](manifest.json)。原日志只保留在 `.cache/planet-recovery-web-20261130/`，不提交 `.log`。

复现：启动本地 Web（默认 5191），使用 [verify-ui.cjs](verify-ui.cjs) 和 [verify-routes.cjs](verify-routes.cjs)。它们主动拦截所有 API 并拒绝外部请求；无需真实账号或模型凭据。生产只读旧课程回读另见 [core-final](../media-web-production-2026-11-30/core-final/README.md)，不与本组合并解释。

末次窄修：恢复成功后清除旧失败，保留补充语境和链接。再次返回表单不会误报旧失败，也不能报送不存在的新失败；[手机完整画面](success-return-no-stale-failure-mobile.png)、[行为证据](success-return-evidence.json)、[复现脚本](verify-success-return.cjs) 已归档。该一行修改后仅重跑必要的 46 项星球测试与本项界面回归，全部通过；正式隔离构建由主线程统一重建。累计 12 张截图已亲自查看。
