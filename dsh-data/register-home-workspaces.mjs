/**
 * Register the home directories `workspace` and `modes` during profile startup.
 * `workspaceRegistry.create` keeps an existing record for the same directory.
 * n8n registers those same directory names after startup; the path match makes
 * the later call reuse this record.
 */

import { mkdir } from 'node:fs/promises'

/** Directory names n8n also registers for a home. The workspace title is this name. */
const HOME_WORKSPACE_NAMES = ['workspace', 'modes']

/** Wait for the boot path resolver and the workspace registry. */
export const inject = ['dshHomePath', 'workspaceRegistry']

/**
 * Create both directories under the current home and register them.
 * @param ctx - Host context. `dshHomePath` resolves the home without a stored absolute path.
 * @returns settles after both registrations exist.
 */
export async function apply(ctx) {
  for (const name of HOME_WORKSPACE_NAMES) {
    const directory = ctx.dshHomePath(name)
    await mkdir(directory, { recursive: true })
    await ctx.workspaceRegistry.create(directory)
  }
}
