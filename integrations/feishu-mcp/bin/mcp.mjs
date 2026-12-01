/**
 * Forward argv to the installed Feishu OpenAPI MCP CLI.
 * The parent MCP client owns stdio, so this process passes those streams through.
 */
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const cli = require.resolve('@larksuiteoapi/lark-mcp/dist/cli.js')
const child = spawn(process.execPath, [cli, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: process.env,
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exit(code ?? 1)
})
