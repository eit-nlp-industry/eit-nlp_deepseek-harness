/** Product-page copy. */

/** Dictionary namespace owned by this plugin. */
export const NS = 'productPage'

/** Simplified Chinese dictionary. */
export const zh = {
  'hero.headline': '我们开始吧',
  'placeholder': '请开始，描述你想要的任务',
}

/** English dictionary. */
export const en: Record<keyof typeof zh, string> = {
  'hero.headline': "Let's get started",
  'placeholder': 'Describe what you want to build, / commands, @ files or sessions',
}

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Product-page hero copy. */
    productPage: keyof typeof zh
  }
}
