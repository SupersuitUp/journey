import type { CSSProperties } from 'react'

// The look Journey draws with. The screens are drawn with the component library's roles (--foreground, --card,
// --primary ...), which an app sets once with appTheme() and which change between day and night. An app that keeps other
// colours for these screens alone hands them to <JourneyProvider theme>, and they are laid over the roles for what is
// inside that provider and nowhere else. Nothing here can be changed after it is loaded.
export interface ThemeTokens {
  serif: string; bg: string; ink: string; muted: string; hairline: string; onInk: string
  accent: string; danger: string
}

const ROLES: Readonly<Record<keyof ThemeTokens, readonly string[]>> = Object.freeze({
  serif: ['--font-display'], bg: ['--background'], ink: ['--foreground', '--primary'], muted: ['--muted-foreground'], hairline: ['--border'],
  onInk: ['--primary-foreground'], accent: ['--accent-ink'], danger: ['--destructive'],
})

/** The app's own values as the library's roles. A value left undefined keeps the library's, and so does a role handed
 *  down as itself: a variable set to itself has no value. */
export function rolesFrom(theme: Partial<ThemeTokens> | undefined): CSSProperties {
  const out: Record<string, string> = {}
  for (const [name, roles] of Object.entries(ROLES)) {
    const value = theme?.[name as keyof ThemeTokens]
    if (typeof value !== 'string') continue
    const same = /^var\(\s*(--[\w-]+)/.exec(value)?.[1]
    for (const role of roles) if (role !== same) out[role] = value
  }
  return out as CSSProperties
}
