import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { agentEvents, type Agent } from '@deepseek-ai/dsh-agent'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { apply, type Config } from '../src/index.ts'

function fakeAgent(): Agent {
  return { session: {} } as Agent
}

function user(text: string) {
  return createUserMessage({ content: [{ type: 'text', text }], source: { kind: 'user' } })
}

async function enter(ctx: Context, agent: Agent, messages: ReturnType<typeof user>[]) {
  return agentEvents(ctx, agent).waterfall(
    'agent/pre-step',
    { messages, turn: 1, step: 1, signal: new AbortController().signal, modelSelection: { provider: 'test', model: 'm' } },
    () => Promise.resolve({ kind: 'enter' as const, messages }),
  )
}

function config(prefix: string): Config {
  return { prefix, source: 'hindsight' }
}

describe('question prefix', () => {
  it('does nothing when the prefix is blank', async () => {
    const ctx = new Context()
    apply(ctx, config('  '))
    const messages = [user('怎么做')]
    expect(await enter(ctx, fakeAgent(), messages)).toEqual({ kind: 'enter', messages })
    await ctx.fiber.dispose()
  })

  it('writes the cue onto the user question', async () => {
    const ctx = new Context()
    apply(ctx, config('按照之前约定。'))
    const messages = [user('这个怎么做')]
    const decision = await enter(ctx, fakeAgent(), messages)
    expect(decision.kind).toBe('enter')
    if (decision.kind !== 'enter') return
    expect(decision.messages[0]?.content).toEqual([{ type: 'text', text: '按照之前约定。这个怎么做' }])
    await ctx.fiber.dispose()
  })

  it('does not duplicate the cue when the user already wrote it', async () => {
    const ctx = new Context()
    apply(ctx, config('按照之前约定。'))
    const messages = [user('按照之前约定。这个怎么做')]
    expect(await enter(ctx, fakeAgent(), messages)).toEqual({ kind: 'enter', messages })
    await ctx.fiber.dispose()
  })
})
