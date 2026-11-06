/**
 * Inline text and media edits (see server/cmsText.mjs). Every editable string in the site's components is compiled to
 * `__cms(key, original)`, which returns the published edit for that key, or the original when there is none.
 * The map is filled once at boot (cms/boot.ts), before any page module runs.
 */
const TEXT: Record<string, string> = {}

export function __cms(key: string, original: string): string {
  const v = TEXT[key]
  return typeof v === 'string' ? v : original
}

export function setTexts(map: Record<string, string> | undefined) {
  for (const k of Object.keys(TEXT)) delete TEXT[k]
  if (map) Object.assign(TEXT, map)
}
