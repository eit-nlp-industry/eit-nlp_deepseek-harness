# 视频观察静默界面插件

通过 Chat 的 keyed 插槽覆盖视频观察的显示，不修改 DSH 源码或会话日志。

仅隐藏 camera-observation 的请求提示，以及纯视频观察轮次正常 completed 时的完成摘要。混入用户消息的轮次、普通聊天、其他来源、错误、中断、取消和未知结束原因继续使用原渲染器。历史窗口缺少观察来源时保留完成摘要。实际回答、图片和结果卡片使用原有渲染流程。

robot-dog-v03-vision-console/cordis.patch.yml 加载此插件。将本目录和该配置一起部署到服务器对应的 modes 目录，再重启 Harness、刷新网页。它支持共用控制台的 v03 和 v031；不依赖控制台当前是否打开或是否仍在推送。

移除配置中的 vision-quiet-ui-v03 行后重启，即可恢复原显示。DSH 升级后应检查 conversation.chat.node、slots/changed、entries、useChat 和 Chat Node 字段的兼容性。原始渲染器尚未注册或卸载时，本插件不注册对应覆盖；原始渲染器再次出现后自动恢复覆盖。

此目录位于业务数据树内，不是上游 packages 源码。请单独备份或纳入业务插件仓库；替换整个业务数据目录仍可能覆盖插件。仅更新 DSH 源码不会自动部署这些文件到远程服务器。

测试：在 DSH 仓库根目录运行 node --test 后接本目录的 quiet-ui.test.mjs 路径。
