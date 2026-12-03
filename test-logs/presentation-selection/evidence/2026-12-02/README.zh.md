# 新增运行与人工评审证据归档

[English](README.md) | 中文

归档日期：2026-12-02。本目录保存新增10例的完整运行证据，以及5份人工填写Excel的原始文件。文件按原始字节归档；不重新评分，不修改答卷或截图。

| 文件 | 内容 |
|---|---|
| [extension-E01-E10-runtime.zip](extension-E01-E10-runtime.zip) | 940个文件：40次正式运行、5次剔除的环境异常尝试、45份原始Session、输入与操作脚本、初始材料与状态更新、render结果meta、DOM、截图、指标和评分快照；同时保留环境排查记录 |
| [human-review-originals.zip](human-review-originals.zip) | 5份填写后的原始Excel，按R1–R5分别存放，保留原文件名；另含7份已有分析记录，便于对应评审结果 |
| [manifest.json](manifest.json) | 两个ZIP及全部成员的SHA-256、字节数、来源位置和答卷映射 |
| [verify.py](verify.py) | 只读校验ZIP、成员哈希、运行位置和原始答卷完整性；不解压、不执行历史脚本 |

运行ZIP内共126张截图，其中118张为正式运行截图，其余为剔除尝试和环境排查截图，不能把全部截图当作正式样本。5次环境异常保留，但不进入40次正式结果。人工评审针对原44例中的10题、20份固定输出，不是新增运行。

人工Excel保留了原证据页的可见性标注问题：部分日志文字并未在实际前端显示，却收录为助手对话。原文件保持不变，该问题及其对评分比较的限制已记录在人工评审ZIP中的汇总报告。原始证据和修订后的解释应分开保存。

## 校验

在此目录执行以下命令；Python需可用：

```sh
python verify.py
```

校验不依赖微信、桌面或原运行服务器。清单中的原路径只记录采集来源，不是解压位置或执行指令。

## 查看展开内容

在本归档根目录 `test-logs/presentation-selection` 下，可解压到已忽略的 `.expanded` 目录：

```powershell
Expand-Archive -LiteralPath './evidence/2026-12-02/extension-E01-E10-runtime.zip' -DestinationPath './.expanded/2026-12-02' -Force
Expand-Archive -LiteralPath './evidence/2026-12-02/human-review-originals.zip' -DestinationPath './.expanded/2026-12-02' -Force
```

运行内容位于 `.expanded/2026-12-02/extension-E01-E10/`；人工原表位于 `.expanded/2026-12-02/human-review-2026-12-02/original-workbooks/R1/` 至 `R5/`。本地原展开目录继续保留，并由Git忽略规则排除重复提交。

本目录是独立增量，不修改旧v0.5证据包与归档清单。便于阅读的报告与评分另行维护在v0.6/v0.7目录；ZIP内已有报告和分数仅作为当时证据快照保留。
