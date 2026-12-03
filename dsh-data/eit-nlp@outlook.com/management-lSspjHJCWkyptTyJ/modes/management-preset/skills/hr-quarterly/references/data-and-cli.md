# 季度考核数据与接口

## 名单

默认 base 为 `CE4Xbin7faAeUPsIepncBBGUnSf`。`08 季度考核名单` table_id 为 `tblYD8Yz384lXSlH`，员工主档为 `tbl3LF4aRXl6MqE6`。每次重新读取线上字段、类型、关联及分页。

| 字段 | 已核对类型 | 用途 |
| --- | --- | --- |
| 考核季度 | 文本 | 检查实际值并识别已确认的年份季度 |
| 纳入考核 | 复选框 | 仅 true 纳入 |
| 员工 | 关联员工主档 | 必须唯一指向一个主档 record_id |
| 绩效表源文件链接 | URL | 写个人副本，不写母版 |
| 名单编号、原因、指定人、说明 | 文本或单选 | 保留原值，不当收件人或通知状态 |

记录可以只写“第四季度”，此时年份不能自行假定。关联对象可能包含 record_ids，不用其显示编号当主档 id。主档“员工账号”提供通知 open_id。

字段读写、分页及错误按 `hr-employees` 的 `references/feishu.md` 执行。使用 CLI 绝对路径并先核对 `api --help`：

- `api GET /open-apis/bitable/v1/apps/<base>/tables/<table>/fields --as bot`
- `api GET /open-apis/bitable/v1/apps/<base>/tables/<table>/records --as bot`
- 单行回读路径为 `.../records/<名单record_id>`。
- 回填用 `api PUT .../records/<名单record_id> --as bot --data -`，stdin JSON 为 `{"fields":{"绩效表源文件链接":{"text":"<年份季度>考核表 - <姓名>","link":"<复制返回的个人url>"}}}`。以本轮 URL 字段 schema 为准，不混用 Base 快捷命令的字段格式。

只提交链接字段，用 JSON 和 stdin 避免 shell 转义。分别检查退出码与 JSON 的 ok，再回读字段。

## 母版与副本

母版为 [考核表母版](https://fcn901usir4q.feishu.cn/wiki/Uw83wVX8YiIoeWk3TW9cPmQBnBf?create_from=copy_within_wiki)，入口类型为 wiki，节点 token 为 `Uw83wVX8YiIoeWk3TW9cPmQBnBf`。先按 `lark-drive-inspect.md` 用 `drive +inspect --url <母版url> --as bot` 解析；已核对底层类型为 sheet，obj_token 为 `K4i8sz3mHhntgdtfTmlcEoHOnyg`，执行时仍以本次解析结果为准。Wiki 节点 token 不可当 spreadsheet token 或个人副本 token 使用。读 CLI 内置 lark-drive、lark-sheets、lark-shared，再按当前动作读 references。

- 结构：读 `lark-sheets/references/lark-sheets-workbook.md` 后调用 `sheets +workbook-info --spreadsheet-token <本次解析的obj_token> --as bot`，仅当解析的 obj_type 为 sheet 时继续，取得真实 sheet_id；按 `lark-sheets-read-data.md` 读所需单元格，不猜表名或填写坐标。
- 复制：读 `lark-drive/references/lark-drive-copy.md`，调用 `drive +copy --url <母版url> --name <个人名称> --folder-token my_space --as bot`。该复制命令接受 Wiki URL 并解包底层文件，复制到云空间，不在原知识库内创建节点；解析失败时停止，不改用写接口尝试。另有指定目录时替换 folder-token。my_space 解析或写入不支持时索取可访问目录，不切换身份或擅建其他归属。
- 使用复制返回的 data.file_token、data.url、data.file_type。permission_grant 是 CLI 当前登录用户的授权结果，不等于考核员工已能编辑。
- 回读副本结构并核对与母版的工作表对应。只有用户要求填写身份、季度且单元格已定位时，按 `lark-sheets-write-cells.md` 写副本并回读，不改评分内容。

缺失权限以实际接口 missing_scopes 为准。母版结构读取需要 `sheets:spreadsheet:read`，运行时重新核验，不能推断复制、单元格写入、共享和消息权限都已开通。权限失败停止依赖操作。

## 个人权限

读 `lark-drive/references/lark-drive-member-add.md` 和 `lark-shared/references/lark-shared-high-risk-approval.md`。按 help 使用 `drive +member-list --token <副本token> --type sheet --as bot` 核对直接协作者；没有直接条目不能证明不存在继承权限。

需授权时预览 `drive +member-add --token <副本token> --type sheet --member-id <员工open_id> --member-type openid --perm edit --as bot --dry-run`。展示准确目标，获得明确授权后移除 dry-run、加入 CLI 要求的确认参数。核对返回成员和 edit 权限并回读；不改用裸 HTTP 绕过高风险确认。

## 消息与恢复

消息调用及确认由 hr-notify 维护，本技能提供本次季度、收件人及本人链接。编辑权限未确认、回填未回读或收件人未绑定时不发送“请填写”通知。

恢复优先读取已有链接及原会话的复制、回填、授权、发送回执。只有 message_id 等确定证据才标记发送成功；结果不明且无法查证时停止自动补发。当前名单没有独立通知状态字段，不自行新增或假设存在。
