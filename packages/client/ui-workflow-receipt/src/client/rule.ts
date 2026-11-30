/** Display-only receipt for a workflow submission. The Session text stays intact. */
import type { UserTextRule } from '@deepseek-ai/dsh-client-ui-conversation/client'

/** Visible receipt. */
const RECEIPT = '我已提交编辑后的流程'

/** Marker that keeps the editable workflow body in the Session text. */
const MARKER = `${RECEIPT}\n<!-- dsh:workflow-submit -->\n`

/** Replace a workflow submission with its receipt in the bubble. */
export const workflowReceiptRule: UserTextRule<'workflow-receipt'> = {
  id: 'workflow-receipt',
  order: 0,
  match(text, from) {
    if (from > 0 || !text.startsWith(MARKER)) return undefined
    return { id: 'text', start: 0, end: text.length, data: { text, display: RECEIPT } }
  },
}
