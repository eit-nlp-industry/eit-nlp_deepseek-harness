/** One-press complete control for a running job that accepts it. */
import { useRef, useState } from 'react'
import type { JobRowActionOwnerProps } from '@deepseek-ai/dsh-client-ui-jobs/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import { NS, type JobCompleteKey } from './locales.ts'
import css from './CompleteButton.module.css'

/**
 * Render the complete button when the row can accept it.
 * @param props - row action and translator.
 * @returns the button, or null when this row cannot be completed.
 */
export function CompleteButton({ label, complete, t }: JobRowActionOwnerProps & PropsLocale<typeof NS>) {
  const [state, setState] = useState<'idle' | 'pending' | 'failed'>('idle')
  const pending = useRef(false)
  if (complete === undefined) return null
  const press = async (): Promise<void> => {
    if (pending.current) return
    pending.current = true
    setState('pending')
    let accepted = false
    try {
      accepted = await complete()
    } catch (error) {
      // The network result may be unknown. Completing is idempotent, so keep the row and allow a retry.
      void error
    }
    if (!accepted) {
      pending.current = false
      setState('failed')
    }
  }
  const title = state === 'failed' ? t('complete.failed') : t('complete.task', { label })
  return (
    <button
      type="button"
      className={state === 'failed' ? `${css.complete} ${css.failed}` : css.complete}
      disabled={state === 'pending'}
      aria-label={title}
      title={title}
      onClick={() => { void press() }}
    >
      {t(state === 'pending' ? 'complete.pending' : state === 'failed' ? 'complete.failed' : 'complete.action')}
    </button>
  )
}

export type { JobCompleteKey }
