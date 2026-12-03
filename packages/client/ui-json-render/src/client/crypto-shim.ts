/**
 * Browser stand-in for Node's `crypto` module. `uuid` resolves its Node build
 * inside this client bundle and only needs these two functions.
 */

import { randomUUID } from '@deepseek-ai/dsh-util-crypto'

export { randomUUID }

/**
 * Fill a view with browser random bytes.
 * @param buffer - Byte view to fill.
 * @returns The same view after filling it.
 */
export function randomFillSync(buffer: Uint8Array): Uint8Array {
  const bytes = new Uint8Array(buffer.byteLength)
  globalThis.crypto.getRandomValues(bytes)
  buffer.set(bytes)
  return buffer
}

/** Node crypto exports used by the bundled UUID implementation. */
export default { randomFillSync, randomUUID }
