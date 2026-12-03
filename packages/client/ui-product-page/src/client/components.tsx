import { useEffect } from 'react'
import type { DocumentTitleOwnerProps } from '@deepseek-ai/dsh-client-ui-layout/client'
import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { HeroBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import { EitNlpLogo } from './EitNlpLogo.tsx'

/**
 * Render the expanded or rail lockup.
 * @param props - seat size and placement.
 * @returns the EIT lockup.
 */
export function ProductBrandMark({ size, placement }: SidebarBrandMarkOwnerProps) {
  return <EitNlpLogo variant="lockup" size={placement === 'expanded' ? 28 : size} />
}

/**
 * Render the hero lockup.
 * @param _props - requested mark size; the product page uses its own height.
 * @returns the EIT lockup.
 */
export function ProductHeroMark(_props: HeroBrandMarkOwnerProps) {
  return <EitNlpLogo variant="lockup" size={44} />
}

/**
 * Render the local running indicator.
 * @param props - accessible label supplied by the chat row.
 * @returns the three-dot indicator.
 */
export function RunningDots({ label }: { readonly label: string }) {
  return <span aria-hidden="true" title={label}>···</span>
}

/**
 * Publish the product document title while mounted.
 * @param props - title setter owned by the frame.
 * @returns nothing.
 */
export function ProductTitle({ setTitle }: DocumentTitleOwnerProps) {
  useEffect(() => {
    setTitle('EIT-NLP')
    return () => { setTitle(undefined) }
  }, [setTitle])
  return null
}
