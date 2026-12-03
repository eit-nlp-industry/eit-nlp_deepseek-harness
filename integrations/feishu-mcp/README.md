# Feishu OpenAPI MCP

English | [中文](README.zh.md)

This directory provides the launcher for `@larksuiteoapi/lark-mcp`. The calling preset supplies app credentials from the home environment file.

Install dependencies in this directory.

```sh
npm install
```

`node_modules` stays outside version control. The preset locates `bin/mcp.mjs` from the process working directory or from the profile’s relative path to the repository root.
