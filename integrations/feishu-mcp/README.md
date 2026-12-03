# Feishu OpenAPI MCP

English | [中文](README.zh.md)

The finance preset starts `@larksuiteoapi/lark-mcp` through this directory. App credentials come from `FEISHU_PRODUCTION_APP_ID` and `FEISHU_PRODUCTION_APP_SECRET` in the home environment file.

Install dependencies in this directory.

```sh
npm install
```

`node_modules` stays outside version control. The preset locates `bin/mcp.mjs` from the process working directory or from the profile’s relative path to the repository root.
