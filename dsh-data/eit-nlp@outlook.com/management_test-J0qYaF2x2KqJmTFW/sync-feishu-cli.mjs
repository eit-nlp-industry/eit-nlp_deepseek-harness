/**
 * Keep lark-cli's saved app aligned with this home's .env.
 * The Feishu plugin reads lark-cli's own config, not FEISHU_APP_ID.
 */

import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** Wait for the launched profile so the home .env can be found without a stored absolute path. */
export const inject = ['profileContext']

const APP_ID = 'FEISHU_APP_ID'
const APP_SECRET = 'FEISHU_APP_SECRET'

/**
 * Write the home .env app into lark-cli when the saved app or secret differs.
 * @param ctx - Host context. `profileContext.home` is this harness home.
 * @returns settles after the saved app matches the file, or after a failed sync is logged.
 */
export async function apply(ctx) {
  const envPath = join(ctx.profileContext.home, '.env')
  let file
  try {
    file = parseEnv(await readFile(envPath, 'utf8'))
  } catch (error) {
    ctx.logger.warn(`feishu cli sync: cannot read ${envPath}: ${errorMessage(error)}`)
    return
  }
  const appId = file[APP_ID]
  const secret = file[APP_SECRET]
  if (!appId || !secret) {
    ctx.logger.warn('feishu cli sync: .env is missing FEISHU_APP_ID or FEISHU_APP_SECRET')
    return
  }
  const cli = resolveCli(ctx.profileContext.dir)
  if (cli === undefined) {
    ctx.logger.warn('feishu cli sync: lark-cli is not installed')
    return
  }
  const stamp = createHash('sha256').update(appId).update('\0').update(secret).digest('hex')
  const stampPath = join(homedir(), '.lark-cli', 'env-sync.sha256')
  if (await savedAppId(homedir()) === appId && await readStamp(stampPath) === stamp) return
  const result = await run(cli, ['config', 'init', '--app-id', appId, '--app-secret-stdin', '--brand', 'feishu'], secret)
  if (result.code !== 0 || await savedAppId(homedir()) !== appId) {
    ctx.logger.warn(`feishu cli sync: config init failed (${result.code}): ${redact(result.stderr, secret)}`)
    return
  }
  await mkdir(dirname(stampPath), { recursive: true })
  await writeFile(stampPath, `${stamp}\n`, { mode: 0o600 })
  ctx.logger.info('feishu cli sync: lark-cli now uses FEISHU_APP_ID from .env')
}

/**
 * Read the app id saved for the current user.
 * @param home - The user home that holds `.lark-cli`.
 * @returns the saved app id, or an empty string when the file is missing or unreadable.
 */
async function savedAppId(home) {
  try {
    const config = JSON.parse(await readFile(join(home, '.lark-cli', 'config.json'), 'utf8'))
    const apps = Array.isArray(config.apps) ? config.apps : []
    const app = apps.find((item) => item && item.appId === config.currentAppId) ?? apps[0]
    return typeof app?.appId === 'string' ? app.appId : ''
  } catch (error) {
    return ''
  }
}

/**
 * @param path - Stamp file written after a successful sync.
 * @returns the stored hash, or an empty string when it is absent.
 */
async function readStamp(path) {
  try {
    return (await readFile(path, 'utf8')).trim()
  } catch (error) {
    return ''
  }
}

/**
 * Resolve the lark-cli executable installed with this profile's Feishu plugin.
 * @param profileDir - The launched profile directory.
 * @returns the executable path, or `undefined` when the package is not installed.
 */
function resolveCli(profileDir) {
  const pkg = join(profileDir, 'node_modules/@deepseek-ai/dsh-feishu/package.json')
  if (!existsSync(pkg)) return undefined
  try {
    const root = dirname(createRequire(pkg).resolve('@larksuite/cli/package.json'))
    const bin = join(root, 'bin', 'lark-cli')
    return existsSync(bin) ? bin : undefined
  } catch (error) {
    return undefined
  }
}

/**
 * Parse KEY=VALUE lines. Quotes around a value are removed; the rest is literal.
 * @param text - The `.env` file contents.
 * @returns the variables present in the file.
 */
function parseEnv(text) {
  const values = {}
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    values[key] = value
  }
  return values
}

/**
 * Run lark-cli and collect stderr.
 * @param cli - Absolute lark-cli path.
 * @param args - Arguments after the executable.
 * @param secret - App secret written to stdin, when this command reads it there.
 * @returns the exit code and stderr.
 */
function run(cli, args, secret) {
  return new Promise((resolve) => {
    const child = spawn(cli, args, { stdio: ['pipe', 'ignore', 'pipe'] })
    let stderr = ''
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('error', (error) => resolve({ code: 1, stderr: errorMessage(error) }))
    child.on('close', (code) => resolve({ code: code ?? 1, stderr }))
    child.stdin.end(secret)
  })
}

/**
 * @param error - A thrown value.
 * @returns a short message.
 */
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

/**
 * @param text - Process output.
 * @param secret - The secret that must not remain in the text.
 * @returns the text with the secret removed.
 */
function redact(text, secret) {
  return text.split(secret).join('[redacted]').trim()
}
