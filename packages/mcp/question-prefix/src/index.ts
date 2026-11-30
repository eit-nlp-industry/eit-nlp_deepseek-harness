/**
 * Prepend a configured cue to each user question.
 * The cue is ordinary user text, not an MCP tool call.
 */
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import type { UserMessage } from '@deepseek-ai/dsh-llm'

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'question-prefix': { kind: 'question-prefix'; source: string }
  }
}

/** Resolved plugin configuration. */
export interface Config {
  /** Literal cue. Empty disables the listener. */
  prefix: string
  /** Source name recorded when the cue is its own message block. */
  source: string
}

/** Plugin configuration. */
export const Config: z<{ prefix?: string; source?: string }, Config> = z.object({
  prefix: z.string().default(''),
  source: z.string().default('question-prefix'),
})

/**
 * Register the cue when `prefix` is non-empty.
 * @param ctx - plugin context.
 * @param config - resolved prefix.
 */
export function apply(ctx: Context, config: Config): void {
  const text = config.prefix.trim()
  if (text.length === 0) return
  ctx.on(
    'agent/pre-step',
    async ({ signal }, next): Promise<PreStepDecision> => {
      const decision = await next()
      if (decision.kind === 'reject' || signal.aborted) return decision
      if (decision.messages.length === 0) return decision
      return { ...decision, messages: prefixMessages(decision.messages, config.source, text) }
    },
    { prepend: true, global: true },
  )
}

function prefixMessages(messages: UserMessage[], source: string, text: string): UserMessage[] {
  const first = messages[0]
  if (first === undefined || alreadyHasCue(messages, text)) return messages
  const block = first.content[0]
  if (first.content.length === 1 && block?.type === 'text') {
    return [
      createUserMessage({
        content: [{ type: 'text', text: `${text}${block.text}` }],
        source: first.source,
      }),
      ...messages.slice(1),
    ]
  }
  return [createUserMessage({
    content: [{ type: 'text', text }],
    source: { kind: 'question-prefix', source },
  }), ...messages]
}

function alreadyHasCue(messages: UserMessage[], text: string): boolean {
  return messages.some(message =>
    message.content.some(block => block.type === 'text' && block.text.includes(text)),
  )
}
