/**
 * Gate for forbidden credential or endpoint environment inlines in shipped
 * Cordis configuration.
 * @module scripts/verify-config-source-ownership
 */

import { globSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')

/** Shipped Cordis configuration these rules apply to. */
const SHIPPED_CONFIG_GLOBS = [
  'apps/*/config/**/*.yml',
  // Bundle identity comes from the package manifest, not the domain directory.
  'packages/*/*/cordis.patch.yml',
  'packages/*/*/presets/*.patch.yml',
  // The Python runtime ships its own default composition inside the wheel.
  'python/*/src/**/cordis.yml',
]

/** Ordinary single-line configuration forms this source check rejects; not full YAML analysis. */
const INLINE_DENY = /^\s*(apiKey|baseURL|apiKeyEnv|authToken|headers)\s*:\s*!!js\b/

/** Return every forbidden inline environment form in shipped configuration. */
export function collectConfigSourceOwnershipViolations(root: string): string[] {
  const failures: string[] = []
  for (const glob of SHIPPED_CONFIG_GLOBS) {
    for (const file of globSync(glob, { cwd: root })) {
      const rel = file.split(sep).join('/')
      const owners = new Map<number, string>()
      readFileSync(resolve(root, rel), 'utf8').split('\n').forEach((line, index) => {
        const content = /^(\s*)[^\s#]/.exec(line)
        if (content !== null) {
          for (const level of owners.keys()) if (level >= (content[1] ?? '').length) owners.delete(level)
        }
        const entry = /^(\s*)-\s+(id|name):\s*(.*)/.exec(line)
        if (entry !== null) {
          const indent = (entry[1] ?? '').length
          owners.set(indent, entry[2] === 'name' ? (entry[3] ?? '').replace(/['"]/g, '').trim() : '')
        }
        const name = /^(\s*)name:\s*['"]?([^'"\s]+)['"]?\s*$/.exec(line)
        if (name !== null && owners.has((name[1] ?? '').length - 2)) {
          owners.set((name[1] ?? '').length - 2, name[2] ?? '')
        }
        if (!INLINE_DENY.test(line)) return
        // MCP owns transport headers directly; LLM adapter credentials use the credential service.
        if (/^\s*headers\s*:/.test(line) && [...owners.values()].at(-1) === '@deepseek-ai/dsh-mcp-client') return
        failures.push(
          `${rel}:${String(index + 1)}: inlines a credential or endpoint from the environment.`
          + ' The adapter resolves apiKeyEnv through ctx.credentials and the endpoint through the'
          + ' environment snapshot; inlining here bypasses both ladders.',
        )
      })
    }
  }
  return failures
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const failures = collectConfigSourceOwnershipViolations(ROOT)
  if (failures.length > 0) {
    process.stderr.write('verify-config-source-ownership: configuration source ownership violated:\n')
    for (const failure of failures) process.stderr.write(`  ${failure}\n`)
    process.exit(1)
  }

  process.stdout.write(
    'verify-config-source-ownership: credential and endpoint configuration retains its owning service.\n',
  )
}
