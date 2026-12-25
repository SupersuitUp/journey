'use client'

import '@supersuit/components/button/styles.css'
import '@supersuit/components/empty-state/styles.css'
import './styles.css'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@supersuit/components/button'
import { EmptyState } from '@supersuit/components/empty-state'
import type { DayRow, DaysPage } from '../types.js'
import { formatDay } from '../format.js'
import { useJourney } from './context.js'

const itemsLine = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`

// The list of days, newest first, each one card: the date, the first line of the day's account, that day's pictures, and
// how many items it holds (on every card, written up or not). The app hands in the first page it read on the server;
// earlier pages are fetched here by the date cursor. Which days are new to this person is the app's to know, so it
// arrives as `newDays`; beside an open day (a desktop's list and detail) `openDay` marks which one it is. No card
// prefetches its page: each is a dynamic render with signed media. The screen around it gives the margins.
export function JourneyHome({ days, next, newDays = [], openDay, empty = 'A day appears once something from it is contributed.' }: {
  days: DayRow[]; next: string | null; newDays?: readonly string[]; openDay?: string
  /** The line under "Nothing here yet". */
  empty?: string
}) {
  const { config } = useJourney()
  const [rows, setRows] = useState(days)
  const [cursor, setCursor] = useState(next)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [now] = useState(() => new Date())

  const more = async () => {
    if (!cursor || busy) return
    setBusy(true)
    setFailed(false)
    try {
      const res = await fetch(`${config.apiBase}/days?before=${encodeURIComponent(cursor)}`)
      if (!res.ok) throw new Error('failed')
      const page = (await res.json()) as DaysPage
      setRows((had) => [...had, ...page.days])
      setCursor(page.next)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  if (rows.length === 0 && !cursor) return <EmptyState title="Nothing here yet" line={empty} />
  return (
    <div className="jr jr-home">
      <ol className="jr-days">
        {rows.map((d) => (
          <li key={d.day}>
            <Link href={`${config.pageBase}/${d.day}`} prefetch={false} className="jr-day" aria-current={d.day === openDay ? 'page' : undefined}>
              <h2 className="jr-date">
                <span>{formatDay(d.day, now)}</span>
                {newDays.includes(d.day) && <span aria-label="New" role="img" className="jr-new" />}
              </h2>
              {d.firstLine !== null && <p className="jr-first">{d.firstLine}</p>}
              {d.thumbs.length > 0 && (
                <ul className="jr-strip" data-count={Math.min(d.thumbs.length, 4)}>
                  {d.thumbs.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- signed, expiring storage URL
                    <li key={i}><img src={src} alt="" loading="lazy" decoding="async" /></li>
                  ))}
                </ul>
              )}
              <p className="jr-count">{d.firstLine === null ? `${itemsLine(d.count)}, not written up yet` : itemsLine(d.count)}</p>
            </Link>
          </li>
        ))}
      </ol>
      {cursor && <Button wide className="jr-earlier" busy={busy} onClick={() => void more()}>Earlier days</Button>}
      {failed && <p role="alert" className="jr-problem">Could not load earlier days. Try again.</p>}
    </div>
  )
}
