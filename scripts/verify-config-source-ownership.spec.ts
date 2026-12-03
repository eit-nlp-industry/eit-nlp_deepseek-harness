import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { collectConfigSourceOwnershipViolations } from './verify-config-source-ownership.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('configuration source ownership gate', () => {
  it('restores parent ownership after an MCP child row ends', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-config-source-ownership-'))
    roots.push(root)
    const directory = join(root, 'packages/bundle/base')
    mkdirSync(directory, { recursive: true })
    writeFileSync(join(directory, 'cordis.patch.yml'), [
      '- id: model',
      "  name: '@deepseek-ai/dsh-llm-deepseek'",
      '  config:',
      '    plugins:',
      '      - id: memory',
      "        name: '@deepseek-ai/dsh-mcp-client'",
      '        config:',
      '          headers: !!js process.env.MCP_HEADERS',
      '    headers: !!js process.env.MODEL_HEADERS',
      '',
    ].join('\n'))

    const failures = collectConfigSourceOwnershipViolations(root)
    expect(failures).toHaveLength(1)
    expect(failures[0]).toContain('cordis.patch.yml:9:')
  })

  it('allows MCP transport headers while checking the next adapter independently', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-config-source-ownership-'))
    roots.push(root)
    const directory = join(root, 'packages/bundle/base')
    mkdirSync(directory, { recursive: true })
    writeFileSync(join(directory, 'cordis.patch.yml'), [
      '- insert:',
      '    - id: memory',
      "      name: '@deepseek-ai/dsh-mcp-client'",
      '      config:',
      '        headers: !!js process.env.MCP_HEADERS',
      '        apiKey: !!js process.env.API_KEY',
      '    - id: model',
      "      name: '@deepseek-ai/dsh-llm-deepseek'",
      '      config:',
      '        headers: !!js process.env.MODEL_HEADERS',
      '',
    ].join('\n'))

    const failures = collectConfigSourceOwnershipViolations(root)
    expect(failures).toHaveLength(2)
    expect(failures[0]).toContain('cordis.patch.yml:6:')
    expect(failures[1]).toContain('cordis.patch.yml:10:')
  })

  it('rejects inline endpoints in shipped bundle patches', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-config-source-ownership-'))
    roots.push(root)
    const directory = join(root, 'packages/subagent/subagent-claude-code')
    mkdirSync(directory, { recursive: true })
    writeFileSync(
      join(directory, 'cordis.patch.yml'),
      'config:\n  baseURL: !!js process.env.DEEPSEEK_SEARCH_BASE_URL\n',
    )

    expect(collectConfigSourceOwnershipViolations(root)).toEqual([
      'packages/subagent/subagent-claude-code/cordis.patch.yml:2: inlines a credential or endpoint from the environment.'
      + ' The adapter resolves apiKeyEnv through ctx.credentials and the endpoint through the'
      + ' environment snapshot; inlining here bypasses both ladders.',
    ])
  })
})
