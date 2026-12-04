/** Hide camera observation receipts while retaining the original renderers for other inputs and failures. */
window.__ModuleLoader__.load({
  id: '@local/dsh-robot-dog-vision-quiet-ui',
  factory(require) {
    const React = require('react')
    const slot = 'conversation.chat.node'

    function turnNumber(node) {
      const location = node.location
      return location?.kind === 'turn' || location?.kind === 'step' ? location.turn.turn : undefined
    }

    function cameraOnly(snapshot, turn) {
      if (turn === undefined) return false
      const inputs = snapshot.nodes.values().filter(node =>
        turnNumber(node) === turn && ['turn-trigger', 'user', 'steering'].includes(node.kind))
      return inputs.length > 0 && inputs.every(node =>
        node.kind === 'turn-trigger' && node.data.source?.kind === 'camera-observation')
    }

    function replacement(original, kind) {
      return function QuietObservationRow(props) {
        const camera = props.useChat(snapshot => cameraOnly(snapshot, turnNumber(props.node)))
        const reason = props.node.location?.turn?.end?.data.reason.kind
        const hide = kind === 'turn-trigger'
          ? props.node.data.source?.kind === 'camera-observation'
          : camera && reason === 'completed'
        return hide ? null : React.createElement(original, props)
      }
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        for (const key of ['turn-trigger', 'turn-process']) {
          ctx.slots.inject(slot, function* () {
            let current
            let wrapper
            let dispose
            let updating = false
            const reconcile = () => {
              if (updating) return
              const original = ctx.slots.entries(slot)
                .filter(entry => entry.options.key === key && entry.component !== wrapper)
                .sort((a, b) => (a.options.priority ?? 0) - (b.options.priority ?? 0))[0]
              if (original === current) return
              updating = true
              try {
                dispose?.()
                dispose = undefined
                current = original
                wrapper = undefined
                if (!original) return
                wrapper = replacement(original.component, key)
                dispose = ctx.slots.register({
                  name: slot, key, priority: (original.options.priority ?? 0) - 1,
                  locale: original.locale, inject: original.inject,
                  children: original.children, store: original.store,
                }, wrapper)
              } finally { updating = false }
            }
            yield ctx.on('slots/changed', name => { if (name === slot) reconcile() })
            yield () => { updating = true; dispose?.() }
            reconcile()
          })
        }
      },
    }
  },
})
