'use client'

import { useMemo, type ReactNode } from 'react'
import type { JourneyClientConfig } from './config.js'
import { JourneyContext } from './context.js'
import { rolesFrom, type ThemeTokens } from './theme.js'

// Tells every Journey screen under it where its handlers and pages are and, when the app keeps colours of its own for
// them, how they look. Both are plain values, so an app may render this straight from a server component. With no `theme`
// the screens draw in the library's own; a provider never inherits from another one.
export function JourneyProvider({ config, theme, children }: { config: JourneyClientConfig; theme?: Partial<ThemeTokens>; children: ReactNode }) {
  const { apiBase, pageBase } = config
  const value = useMemo(() => ({ config: { apiBase, pageBase } }), [apiBase, pageBase])
  return <JourneyContext.Provider value={value}><div style={{ display: 'contents', ...rolesFrom(theme) }}>{children}</div></JourneyContext.Provider>
}
