# 人事飞书访问

## CLI 调用

下面的 `lark-cli` 表示运行时给出的绝对路径；Windows PowerShell 用 `& '<绝对路径>'` 调用。列出数据表和记录时使用下面已写明的命令。写入字段值时使用 `api` 命令，并先读 `lark-openapi-explorer` 指南和 `api --help`，因为快捷命令的单元格表示和 OpenAPI 字段值可能不同。

- 人事只有预设说明里的 HR base 这一份。说明里没有这个地址就停止。app_token 是链接路径 `/base/` 后的那一段。数据表列表：`api GET /open-apis/bitable/v1/apps/<app_token>/tables --as bot`。表 id 以本次列表里的表名为准。名单里没有同名表就停止，说明缺哪一张。
- 字段列表：`api GET /open-apis/bitable/v1/apps/<app_token>/tables/<table_id>/fields --as bot`
- 记录查询和回读：对应表的 `/records` 或 `/records/<record_id>`，使用 `api GET ... --as bot`。
- 新增记录：`api POST .../records --as bot --data '<JSON>'`，JSON 为 `{"fields":{...}}`。
- 修改记录：`api PUT .../records/<record_id> --as bot --data '<JSON>'`，只传本次确认的 fields。

查询跟随响应里的分页游标，直到范围读全；没有读全时不能据此判断员工不存在或新建记录。大 JSON 按 CLI 指南经 stdin 输入。先检查命令退出码和 JSON 的 `ok`，再读取 `data`。失败或结果不明时停止写入，先查询核对，不能直接重复新增。写入成功后回读若暂未更新，说明尚未确认最新值，不重复写入。

## 出错时

- 没有 `feishu` 技能或 CLI 路径 → 提示用户在插件页检查飞书插件是否启用、CLI 是否下载完成；缺少应用配置时关联人事应用
- `91403`、表不存在、应用未配置 → 说明当前应用读不了这份 base 或找不到指名的表，然后停止。不要换别的 base，不要翻会话缓存、`storages` 或环境变量。应用密钥由启动时同步，技能里不再查找 `FEISHU_APP_ID`
- `99991672` → 应用缺权限，直接说明要开哪个 scope（`base:table:read` / `base:field:read` / `base:record:create` / `base:record:update`），不要重试
- 人员字段写入失败 → 不要改成写姓名再试，回到确认卡片说明这个 id 没写上

人员 id、关联 record_id 和日期毫秒值沿用 OpenAPI 表示；字段值以线上字段类型为准。应用必须已加入目标多维表格的协作者。
