/** Registers the human-complete button on a job row. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-jobs/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import { CompleteButton } from './CompleteButton.tsx'
import { en, type JobCompleteKey, NS, zh } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Manual job-completion copy. */
    jobComplete: JobCompleteKey
  }
}

/** Required services. */
export const inject = ['slots', 'locale']

/**
 * Register the button.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'job-complete: dictionaries')
  ctx.slots.inject('jobs.row.action', () => ctx.slots.register({
    name: 'jobs.row.action',
    id: 'complete',
    order: 0,
    locale: NS,
  }, CompleteButton))
}
