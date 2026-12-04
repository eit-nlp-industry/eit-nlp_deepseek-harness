import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const require = createRequire(new URL('../../../../../packages/client/ui-chat/package.json', import.meta.url))
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const code = readFileSync(new URL('./client.js', import.meta.url), 'utf8')

function node(kind, source = 'camera-observation', reason = 'completed', turn = 1) {
  return { kind, data: { source: { kind: source } },
    location: { kind: 'turn', turn: { turn, end: { data: { reason: { kind: reason } } } } } }
}

function fixture() {
  let plugin
  runInNewContext(code, { window: { __ModuleLoader__: { load: entry => { plugin = entry.factory(require) } } } })
  const entries = ['turn-trigger', 'turn-process'].map(key => ({
    component: props => React.createElement('p', null, props.node.kind),
    options: { key, priority: 0 }, locale: 'chat',
  }))
  const registered = []
  const cleanups = []
  const listeners = new Set()
  const changed = () => { for (const listener of listeners) listener('conversation.chat.node') }
  plugin.apply({
    on: (_event, listener) => { listeners.add(listener); return () => listeners.delete(listener) },
    slots: {
    entries: () => [...entries, ...registered],
    inject: (_slot, callback) => {
      const disposers = [...callback()]
      cleanups.push(() => { for (const dispose of disposers.reverse()) dispose() })
    },
    register: (options, component) => {
      const entry = { options, component }
      registered.push(entry)
      changed()
      return () => { registered.splice(registered.indexOf(entry), 1); changed() }
    },
  } })
  return {
    entries, registered, changed,
    render(row, inputs) {
      const component = registered.find(entry => entry.options.key === row.kind).component
      return renderToStaticMarkup(React.createElement(component, {
        node: row, useChat: selector => selector({ nodes: { values: () => inputs } }),
      }))
    },
    dispose() { for (const cleanup of cleanups) cleanup() },
  }
}

test('hides only camera receipts and successful camera-only summaries', () => {
  const f = fixture()
  const camera = node('turn-trigger')
  assert.equal(f.render(camera, [camera]), '')
  assert.equal(f.render(node('turn-process'), [camera]), '')
  assert.match(f.render(node('turn-trigger', 'schedule'), [camera]), /turn-trigger/)
  assert.match(f.render(node('turn-process'), [camera, node('user', 'user')]), /turn-process/)
  assert.match(f.render(node('turn-process'), [node('turn-trigger', 'schedule')]), /turn-process/)
  assert.match(f.render(node('turn-process'), []), /turn-process/)
  assert.match(f.render(node('turn-process'), [node('turn-trigger', 'camera-observation', 'completed', 2)]), /turn-process/)
  f.dispose()
})

test('retains errors, stops and every unrecognized end reason', () => {
  const f = fixture()
  for (const reason of ['error', 'aborted', 'interrupted', 'max-tokens', 'refusal', 'future-reason']) {
    assert.match(f.render(node('turn-process', 'camera-observation', reason), [node('turn-trigger')]), /turn-process/)
  }
  f.dispose()
})

test('overrides only two cells, retains locale, and unregisters on disposal', () => {
  const f = fixture()
  assert.deepEqual(f.registered.map(entry => entry.options.key), ['turn-trigger', 'turn-process'])
  assert.ok(f.registered.every(entry => entry.options.priority < 0 && entry.options.locale === 'chat'))
  f.dispose()
  assert.equal(f.registered.length, 0)
  assert.equal(f.entries.length, 2)
})

test('withdraws and restores overrides when the original renderer reloads', () => {
  const f = fixture()
  const original = f.entries.pop()
  f.changed()
  assert.equal(f.registered.length, 1)
  f.entries.push(original)
  f.changed()
  assert.equal(f.registered.length, 2)
  assert.equal(f.render(node('turn-process'), [node('turn-trigger')]), '')
  f.dispose()
})
