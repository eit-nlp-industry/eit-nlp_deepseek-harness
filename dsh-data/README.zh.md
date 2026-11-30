# EIT 智能体目录

[English](README.md) | 中文

这些目录是本仓库里的智能体家目录。把 `DSH_HOME` 指到其中一个目录，再启动它的 `n8n-web` profile。这个 profile 名字写在家目录里；使用本仓库不需要 n8n 应用。

## 目录

下表中的每个目录都在 `dsh-data/eit-nlp@outlook.com/` 下面。

| Directory | What you get |
| --- | --- |
| `机器狗-test-POw4jOHBbPamGKJE` | 校园机器狗预设，包括 v0.3 和 v0.3.1、观察调试台，以及机器人后台任务。 |
| `Aris-sg3PqrXt033ICv8X` | 验收和开发预设。外观偏好是 `robotDog`。 |
| `EIT_knowledge_base-3UHyxEKiSqC0h75S` | 知识库预设，覆盖 EST 检索、WeKnora 和储能助手。 |
| `management-lSspjHJCWkyptTyJ` | 财务和人事预设。默认选中的预设是 finance。 |
| `claratest_fyc-3Tjs3gjjIpBRZ9AC` | v0.2 预设。 |
| `test_lyj-oH4G8va8T3fc8vCo` | Web profile，另外挂了 Hindsight MCP 客户端。 |

## 准备仓库

在仓库根目录使用 Node `^24.22.3 || >=26.13.1` 和 pnpm `11.28.5`。

```sh
pnpm install
pnpm run build
```

家目录里如果有 `.env.example`，把它复制成同一目录下的 `.env` 并填上值。`.env` 不进入版本库。

## 启动一个家目录

`dsh --profile n8n-web --help` 会打印 Web 参数。下面这条命令在本机回环地址上启动机器狗，并且不打开浏览器：

```sh
export DSH_HOME="$PWD/dsh-data/eit-nlp@outlook.com/机器狗-test-POw4jOHBbPamGKJE"
pnpm dsh --profile n8n-web --no-open --host 127.0.0.1 --port 13181
```

打开 `http://127.0.0.1:13181`。只有浏览器使用的主机名和绑定地址不同时，才加 `--trusted-host`。每个额外的名字都要单独写一次这个参数。

Ctrl+C 结束进程。一个端口只服务一个家目录；另一个家目录换一个端口启动。

## 第一次启动前要改的路径

这些家目录保存时带的是打包机器上的路径。第一次启动前，把这些路径改到本仓库。

每个 profile 的 `package.json` 用 `link:/data/dsh/...` 链接本地插件。把 `/data/dsh` 换成本仓库里的 `dsh-data` 目录。

机器狗、知识库和 `test_lyj` 还把 `@eit-nlp/dsh-skill2workflow` 链接到 `/opt/skill2workflow/dsh-plugins/skill2workflow`。克隆 `eit-nlp-industry/skill2workflow`，再把这条链接指到克隆目录。

`cordis.patch.yml` 把 `documentsDirectory` 写成 `/data/dsh/...` 家目录。把它改成本地的 `DSH_HOME`。

`test_lyj` 连接 `http://10.37.0.21:8889/mcp/default/` 上的 Hindsight。`failOnStartupError` 为 true，所以这台服务不在时启动会失败。
