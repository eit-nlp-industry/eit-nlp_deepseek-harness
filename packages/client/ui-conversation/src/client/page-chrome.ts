/** Plugin-owned page chrome. Light, dark, and system leave the registry empty. */
import { useSyncExternalStore } from 'react'

/** Keyboard target the header gives a page-chrome shortcut. */
export interface PageChromeKeyTarget {
  /** Active view id, when one is selected. */
  readonly id: string | undefined
  /** Whether the trajectory view is registered. */
  readonly hasTrajectory: boolean
  /**
   * Select one view.
   * @param id - view id.
   */
  select(id: string): void
}

/**
 * Decisions one product page contributes while it is active.
 * The conversation shell applies them and keeps the upstream page when none is registered.
 */
export interface PageChrome {
  /** Headline shown on the blank hero. */
  readonly heroHeadline: string
  /** Placeholder shown in the blank hero composer. */
  readonly heroPlaceholder: string
  /** Whether the preview badge stays beside the headline. */
  readonly showPreviewBadge: boolean
  /** View ids omitted from the tab strip. */
  readonly hiddenViewIds: readonly string[]
  /** Where the view menu is drawn. */
  readonly viewMenu: 'tabs' | 'utilities'
  /** Icon used by the view menu. */
  readonly viewMenuIcon: 'ellipsis' | 'compare'
  /** Whether the trajectory view stays available without developer tools. */
  readonly showTrajectoryWithoutDeveloperTools: boolean
  /**
   * Handle one keydown while this chrome is active.
   * @param event - the key event.
   * @param view - the current view and its selector.
   * @returns true when the chrome consumed the event.
   */
  onKeyDown(event: KeyboardEvent, view: PageChromeKeyTarget): boolean
}

/** One active page-chrome registration. */
export class PageChromeRegistry {
  private current: PageChrome | undefined
  private readonly listeners = new Set<() => void>()

  /**
   * Replace the active page chrome.
   * @param chrome - decisions applied until the disposer runs.
   * @returns the disposer.
   */
  register(chrome: PageChrome): () => void {
    if (this.current !== undefined) throw new Error('page chrome is already registered')
    this.current = chrome
    this.emit()
    return () => {
      if (this.current !== chrome) return
      this.current = undefined
      this.emit()
    }
  }

  /**
   * Read the active page chrome.
   * @returns the registration, or undefined on the upstream page.
   */
  get(): PageChrome | undefined {
    return this.current
  }

  /**
   * Subscribe to registration changes.
   * @param listener - called after register or dispose.
   * @returns the unsubscribe function.
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private emit(): void {
    for (const listener of this.listeners) listener()
  }
}

let bound: PageChromeRegistry | undefined

/**
 * Publish the conversation service's registry to React readers.
 * @param registry - the service-owned registry.
 * @returns the disposer.
 */
export function bindPageChrome(registry: PageChromeRegistry): () => void {
  bound = registry
  return () => { if (bound === registry) bound = undefined }
}

/**
 * Read the active page chrome.
 * @returns the registration, or undefined on the upstream page.
 */
export function usePageChrome(): PageChrome | undefined {
  return useSyncExternalStore(
    onStoreChange => bound?.subscribe(onStoreChange) ?? (() => {}),
    () => bound?.get(),
    () => undefined,
  )
}
