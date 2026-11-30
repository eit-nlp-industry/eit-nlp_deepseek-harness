/** Product page: local chrome for every appearance except light, dark, and system. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { PageChromeKeyTarget } from '@deepseek-ai/dsh-client-ui-conversation/client'

/** Chat view id owned by the conversation shell. */
const CHAT_VIEW_ID = 'chat'
/** Trajectory view id owned by the conversation shell. */
const TRAJECTORY_VIEW_ID = 'trajectory'
import type {} from '@deepseek-ai/dsh-client-ui-chat/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import { ProductBrandMark, ProductHeroMark, ProductTitle, RunningDots } from './components.tsx'
import { en, NS, zh } from './locales.ts'
import './page.css'

/** Body attribute the theme presenter sets for a product appearance. */
const PRODUCT_THEME_ATTRIBUTE = 'data-dsh-product-theme'

/** Required services. */
export const inject = ['slots', 'locale', 'uiConversation']

/**
 * Consume Ctrl+L by switching between trajectory and chat.
 * @param event - the key event.
 * @param view - the current view.
 * @returns true when the shortcut applied.
 */
function onKeyDown(event: KeyboardEvent, view: PageChromeKeyTarget): boolean {
  if (event.defaultPrevented || event.repeat || event.isComposing || event.code !== 'KeyL'
    || !event.ctrlKey || event.metaKey || event.shiftKey || !view.hasTrajectory) return false
  if (event.target instanceof Element && event.target.closest('[role="dialog"], dialog, .xterm, [inert]') !== null) return false
  view.select(view.id === TRAJECTORY_VIEW_ID ? CHAT_VIEW_ID : TRAJECTORY_VIEW_ID)
  return true
}

/**
 * Register product-page chrome while the theme presenter marks the page.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'product-page: dictionaries')
  ctx.effect(() => {
    let stop = (): void => {}
    const sync = (): void => {
      stop()
      stop = () => {}
      if (!document.body.hasAttribute(PRODUCT_THEME_ATTRIBUTE)) return
      const t = ctx.locale.bind(NS)
      const chrome = ctx.uiConversation.pageChrome.register({
        heroHeadline: t('hero.headline'),
        heroPlaceholder: t('placeholder'),
        showPreviewBadge: false,
        hiddenViewIds: [CHAT_VIEW_ID, TRAJECTORY_VIEW_ID],
        viewMenu: 'utilities',
        viewMenuIcon: 'compare',
        showTrajectoryWithoutDeveloperTools: true,
        onKeyDown,
      })
      const marks = [
        ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.register({ name: 'sidebar.brand.mark', priority: -1 }, ProductBrandMark)),
        ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({ name: 'conversation.hero.brand.mark', priority: -1 }, ProductHeroMark)),
        ctx.slots.inject('conversation.chat.running', () => ctx.slots.register({ name: 'conversation.chat.running', priority: -1 }, RunningDots)),
        ctx.slots.inject('shell.documentTitle', () => ctx.slots.register({ name: 'shell.documentTitle' }, ProductTitle)),
      ]
      stop = () => {
        chrome()
        for (const dispose of marks) dispose()
      }
    }
    const observer = new MutationObserver(sync)
    observer.observe(document.body, { attributes: true, attributeFilter: [PRODUCT_THEME_ATTRIBUTE] })
    sync()
    return () => {
      stop()
      observer.disconnect()
    }
  }, 'product-page: chrome')
}
