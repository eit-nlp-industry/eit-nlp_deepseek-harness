// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { JsonRenderPayload } from '@eit/json-render-protocol'
import { JsonRenderCard } from '../src/client/JsonRenderCard.tsx'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (media: string) => ({
    matches: false, media, onchange: null, addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
  }))
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const options = [{ label: '图书馆', value: 'library' }]
const added = '后山服务站'

function formPayload(type: 'select' | 'multipleSelect', allowCreate = true): JsonRenderPayload {
  return {
    format: 'json-render-v1',
    spec: { root: 'main', elements: {
      main: { type: 'Stack', children: ['fields', 'submit'] },
      fields: { type: 'DynamicForm', props: { fields: [{
        type, key: 'place', label: '地点',
        value: { options, allowCreate, multiple: true, default: type === 'multipleSelect' ? ['library'] : 'library' },
      }] } },
      submit: { type: 'Button', props: { label: '确认地点' }, on: { press: { action: 'form.submit' } } },
    } },
  }
}

it.each(['select', 'multipleSelect'] as const)('creates and submits an option from a DynamicForm %s', async (type) => {
  const submitForm = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
  render(<JsonRenderCard payload={formPayload(type)} instanceId={type} submitForm={submitForm} />)
  const input = screen.getByRole('combobox')
  fireEvent.mouseDown(input)
  fireEvent.change(input, { target: { value: `  ${added}  ` } })
  fireEvent.click(await screen.findByText(`新增「${added}」`))
  expect(submitForm).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: '确认地点' }))
  expect(await screen.findByText('已提交，等待继续回答')).toBeTruthy()
  expect(submitForm).toHaveBeenCalledOnce()
  const sent = submitForm.mock.calls[0]![0]
  expect(sent).toContain(added)
  expect(sent.includes('library')).toBe(type === 'multipleSelect')
  if (type === 'select') expect(sent).toContain(`地点：${added}`)
})

it('does not offer a duplicate option when its existing label is entered', async () => {
  render(<JsonRenderCard payload={formPayload('select')} instanceId="existing" submitForm={async () => {}} />)
  const input = screen.getByRole('combobox')
  fireEvent.mouseDown(input)
  fireEvent.change(input, { target: { value: '图书馆' } })
  expect(screen.queryByText('新增「图书馆」')).toBeNull()
  fireEvent.change(input, { target: { value: added } })
  expect(await screen.findByText(`新增「${added}」`)).toBeTruthy()
})

it('keeps a closed option list when creation is disabled', () => {
  render(<JsonRenderCard payload={formPayload('select', false)} instanceId="closed" submitForm={async () => {}} />)
  fireEvent.mouseDown(screen.getByRole('combobox'))
  expect(screen.getAllByText('图书馆').length).toBeGreaterThan(0)
  fireEvent.change(screen.getByRole('combobox'), { target: { value: added } })
  expect(screen.queryByText(`新增「${added}」`)).toBeNull()
})

it('creates and submits an option through the standalone Select component', async () => {
  const submitForm = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
  const payload: JsonRenderPayload = {
    format: 'json-render-v1', state: { initial: { form: { place: 'library' } } },
    spec: { root: 'main', elements: {
      main: { type: 'Stack', children: ['field', 'submit'] },
      field: { type: 'FormField', props: { label: '地点' }, children: ['choice'] },
      choice: { type: 'Select', props: { fieldKey: 'place', options, allowCreate: true } },
      submit: { type: 'Button', props: { label: '确认地点' }, on: { press: { action: 'form.submit' } } },
    } },
  }
  render(<JsonRenderCard payload={payload} instanceId="standalone" submitForm={submitForm} />)
  const input = screen.getByRole('combobox')
  fireEvent.mouseDown(input)
  fireEvent.change(input, { target: { value: added } })
  fireEvent.click(await screen.findByText(`新增「${added}」`))
  fireEvent.click(screen.getByRole('button', { name: '确认地点' }))
  expect(await screen.findByText('已提交，等待继续回答')).toBeTruthy()
  expect(submitForm).toHaveBeenCalledOnce()
  expect(submitForm.mock.calls[0]![0]).toContain(`地点：${added}`)
})
