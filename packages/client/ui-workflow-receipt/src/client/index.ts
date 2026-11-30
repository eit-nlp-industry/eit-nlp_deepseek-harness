/** Show a workflow submission as its receipt. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { workflowReceiptRule } from './rule.ts'

/** Required services. */
export const inject = ['uiConversation']

/**
 * Register the display rule.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.uiConversation.userText.register(workflowReceiptRule), 'workflow-receipt: rule')
}
