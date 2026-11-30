// @vitest-environment jsdom
import { cleanup } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FIXED_VIEW_ID } from '@deepseek-ai/dsh-client-ui-conversation/src/client/view-pins.ts'
import { TRAJECTORY_VIEW_ID } from '@deepseek-ai/dsh-client-ui-conversation/src/client/view-selection.ts'
import { apply } from '../src/client/index.ts'

afterEach(() => {
  cleanup()
  document.body.removeAttribute('data-dsh-product-theme')
})

describe('product page chrome', () => {
  it('registers only while the product appearance attribute is set', async () => {
    const registered: string[] = []
    const slots: string[] = []
    const ctx = {
      effect(run: () => void): void { run() },
      locale: {
        register: () => () => {},
        bind: () => (key: string) => key,
      },
      uiConversation: {
        pageChrome: {
          register(chrome: { heroHeadline: string; hiddenViewIds: readonly string[] }): () => void {
            registered.push(chrome.heroHeadline)
            expect(chrome.hiddenViewIds).toEqual([FIXED_VIEW_ID, TRAJECTORY_VIEW_ID])
            return () => { registered.pop() }
          },
        },
      },
      slots: {
        inject(_name: string, fill: () => () => void): () => void {
          return fill()
        },
        register(options: { name: string }): () => void {
          slots.push(options.name)
          return () => { slots.splice(slots.indexOf(options.name), 1) }
        },
      },
    }
    apply(ctx as never)
    expect(registered).toEqual([])
    document.body.setAttribute('data-dsh-product-theme', 'robotDog')
    await vi.waitFor(() => { expect(registered).toEqual(['hero.headline']) })
    expect(slots).toEqual([
      'sidebar.brand.mark',
      'conversation.hero.brand.mark',
      'conversation.chat.running',
      'shell.documentTitle',
    ])
    document.body.removeAttribute('data-dsh-product-theme')
    await vi.waitFor(() => { expect(registered).toEqual([]) })
    expect(slots).toEqual([])
  })
})
