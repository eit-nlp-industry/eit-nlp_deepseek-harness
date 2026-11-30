// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type {} from '../src/client/index.ts'
import { CompleteButton } from '../src/client/CompleteButton.tsx'
import { zh } from '../src/client/locales.ts'

afterEach(() => { cleanup() })

function t(key: string, params?: Record<string, unknown>): string {
  const template = zh[key as keyof typeof zh]
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = params?.[name]
    return typeof value === 'string' ? value : ''
  })
}

describe('complete button', () => {
  it('renders nothing when the row cannot be completed', () => {
    const { container } = render(<CompleteButton label="inspect" t={t} />)
    expect(container.querySelector('button')).toBeNull()
  })

  it('calls the jobs callback once', async () => {
    const complete = vi.fn(async () => true)
    render(<CompleteButton label="inspect" complete={complete} t={t} />)
    fireEvent.click(screen.getByRole('button', { name: '手动完成任务 inspect' }))
    expect(complete).toHaveBeenCalledOnce()
    const button = await screen.findByRole('button', { name: '手动完成任务 inspect' })
    expect(button.textContent).toBe('提交中…')
    expect(button.hasAttribute('disabled')).toBe(true)
  })
})
