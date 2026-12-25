import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

import { JourneyProvider } from './provider.js'
import { JourneyHome } from './journey-home.js'
import { JourneyDay } from './journey-day.js'
import type { DayRow, DayView } from '../types.js'

const CONFIG = { apiBase: '/api/journey', pageBase: '/journey' }
const ROW: DayRow = { day: '2026-10-12', firstLine: 'They shipped.', thumbs: [], count: 1 }
const VIEW: DayView = {
  day: '2026-10-12', account: null, accountPending: false, removedCount: 0,
  groups: [{ name: 'calls', items: [] }, { name: 'media', items: [] }, { name: 'texts', items: [] }, { name: 'shipped', items: [{ key: 'shipped:r1', kind: 'shipped', at: '2026-10-12T21:00:00.000Z', by: ['ada'], title: 'Released 0.1.0', summaries: [] }] }],
}
// The value a role has where this text is drawn: the nearest one laid over the library's, else none.
const role = (el: HTMLElement, name: string) => { for (let n: HTMLElement | null = el; n; n = n.parentElement) { const v = n.style.getPropertyValue(name); if (v) return v } return '' }

describe('JourneyProvider', () => {
  it('links every day to wherever the app keeps its pages', () => {
    render(<JourneyProvider config={{ ...CONFIG, pageBase: '/days' }}><JourneyHome days={[ROW]} next={null} /></JourneyProvider>)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/days/2026-10-12')
  })

  it('hands every screen under it the look the app set, and the library\'s for what the app left out', () => {
    render(<JourneyProvider config={CONFIG} theme={{ ink: '#202020' }}><JourneyHome days={[ROW]} next={null} /></JourneyProvider>)
    expect(role(screen.getByText('They shipped.'), '--foreground')).toBe('#202020')
    expect(role(screen.getByText('They shipped.'), '--muted-foreground')).toBe('')
  })

  it('with no theme, or a value left undefined, it draws in the library\'s own', () => {
    render(<JourneyProvider config={CONFIG} theme={{ ink: undefined }}><JourneyHome days={[ROW]} next={null} /></JourneyProvider>)
    expect(role(screen.getByText('They shipped.'), '--foreground')).toBe('')
  })

  it('never hands a colour down as itself, which would leave it with no value at all', () => {
    render(<JourneyProvider config={CONFIG} theme={{ ink: 'var(--foreground)' }}><JourneyHome days={[ROW]} next={null} /></JourneyProvider>)
    expect(role(screen.getByText('They shipped.'), '--foreground')).toBe('')
    expect(role(screen.getByText('They shipped.'), '--primary')).toBe('var(--foreground)')
  })

  it('two providers on one page share nothing: each screen has its own look and its own addresses', () => {
    render(
      <>
        <JourneyProvider config={{ ...CONFIG, pageBase: '/first' }} theme={{ ink: '#010203' }}><JourneyHome days={[{ ...ROW, firstLine: 'First.' }]} next={null} /></JourneyProvider>
        <JourneyProvider config={{ ...CONFIG, pageBase: '/second' }}><JourneyHome days={[{ ...ROW, firstLine: 'Second.' }]} next={null} /></JourneyProvider>
        <JourneyProvider config={{ ...CONFIG, pageBase: '/third' }} theme={{ ink: '#0a0b0c' }}><JourneyDay view={VIEW} names={{ ada: 'Ada' }} /></JourneyProvider>
      </>,
    )
    expect(role(screen.getByText('First.'), '--foreground')).toBe('#010203')
    expect(role(screen.getByText('Second.'), '--foreground')).toBe('')
    expect(role(screen.getByText('Released 0.1.0'), '--foreground')).toBe('#0a0b0c')
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/first/2026-10-12', '/second/2026-10-12'])
  })

  it('a look set for one render is gone from the next: two requests rendered on one server share nothing', () => {
    const themed = renderToString(<JourneyProvider config={{ ...CONFIG, pageBase: '/one' }} theme={{ ink: '#010203' }}><JourneyHome days={[ROW]} next={null} /></JourneyProvider>)
    const plain = renderToString(<JourneyProvider config={{ ...CONFIG, pageBase: '/two' }}><JourneyHome days={[ROW]} next={null} /></JourneyProvider>)
    expect(themed).toContain('#010203')
    expect(themed).toContain('/one/2026-10-12')
    expect(plain).not.toContain('#010203')
    expect(plain).not.toContain('/one/')
  })

  it('a screen drawn outside a provider says what is missing', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<JourneyHome days={[ROW]} next={null} />)).toThrow('Journey is not configured: render its screens inside <JourneyProvider>')
    expect(() => render(<JourneyDay view={VIEW} names={{}} />)).toThrow('Journey is not configured')
    quiet.mockRestore()
  })
})
