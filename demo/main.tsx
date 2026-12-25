// The two screens as an app would hold them, in the colours of a sample app, by day and by night (it follows the device).
// The people, the words and the pictures are made up, and no request leaves the page. Run it: npm run demo
//   ?screen=home|empty|day|pending|both   both is a desktop's list beside the open day
import '@supersuit/components/backdrop/styles.css'
import { createRoot } from 'react-dom/client'
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime'
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { Backdrop } from '@supersuit/components/backdrop'
import { appTheme } from '@supersuit/components/theme'
import { JourneyDay, JourneyHome, JourneyProvider } from '../src/client/index.js'
import type { DayRow, DayView, ItemView } from '../src/types.js'

const scene = (a: string, b: string, c: string, d: string, w = 400, h = 300) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><rect width="${w}" height="${h}" fill="${a}"/><circle cx="${w * 0.7}" cy="${h * 0.3}" r="${h * 0.13}" fill="${b}"/><path d="M0 ${h * 0.62}Q${w * 0.3} ${h * 0.48} ${w * 0.6} ${h * 0.64}T${w} ${h * 0.58}V${h}H0Z" fill="${c}"/><path d="M0 ${h * 0.8}Q${w * 0.35} ${h * 0.68} ${w * 0.65} ${h * 0.82}T${w} ${h * 0.78}V${h}H0Z" fill="${d}"/></svg>`)
const pics = [scene('#F6C9A0', '#FFF1CF', '#5E8C9A', '#2F5D6B'), scene('#CFE3E6', '#FFFFFF', '#8FB58A', '#557F57', 300, 400), scene('#E9B7B0', '#FBE7C6', '#A7617A', '#6A3B57'), scene('#BFD0EA', '#FFF7E0', '#6E7FA8', '#3B4A73')]
const NAMES = { ana: 'Ana', ben: 'Ben' }
const at = (h: number) => `2031-04-05T${String(h).padStart(2, '0')}:10:00.000Z`
const pic = (key: string, i: number, w: number, h: number, scene?: string): ItemView => ({ key, kind: 'photo', at: at(15), by: ['ben'], summaries: [], ...(scene ? { scene } : {}), media: { kind: 'photo', width: w, height: h, thumbUrl: pics[i], displayUrl: pics[i] } })
const q = new URLSearchParams(location.search), screen = q.get('screen') ?? 'home'

const days: DayRow[] = [
  { day: '2031-04-05', firstLine: 'Ana and Ben walked the shop floor before it opened and settled the window.', thumbs: pics, count: 9 },
  { day: '2031-04-04', firstLine: 'The supplier called back. The oak can be here by the first week of May.', thumbs: [], count: 3 },
  { day: '2031-04-03', firstLine: null, thumbs: [pics[2]], count: 4 },
  { day: '2031-04-01', firstLine: 'A quiet day on the numbers, and one good idea about the bench.', thumbs: [pics[1], pics[3]], count: 6 },
  { day: '2031-03-30', firstLine: 'Ben drove up to see the workshop. Ana took the first order over the phone.', thumbs: [pics[3], pics[0], pics[2]], count: 5 },
]
let view: DayView = {
  day: '2031-04-05',
  account: screen === 'pending' ? null : { by: 'ana', at: at(23), text: 'Ana and Ben walked the shop floor before it opened and settled the window. It stays plain: one bench, one lamp, and the light from the street.\n\nOver lunch they went through the first month. The oak is the slow part, so the small stools ship first, and the long table waits for May.\n\nThe day ended with the sign up on the wall, a little crooked, and neither of them wanted to fix it.' },
  accountPending: screen === 'pending',
  groups: [
    { name: 'calls', items: [
      { key: 'c1', kind: 'call', at: at(14), by: ['ana', 'ben'], title: 'The first month', summaries: [{ by: 'ana', text: 'Stools ship first. The long table waits for the oak in May.' }, { by: 'ben', text: 'I ask the mill for a firm date by Tuesday.' }] },
      { key: 'c2', kind: 'call', at: at(17), by: ['ben'], title: 'With the landlord', line: 'The lease runs from the first. The back door gets a new lock.', summaries: [], others: true },
    ] },
    { name: 'media', items: [pic('p1', 0, 400, 300, 'The front window from across the street, just after sunrise.'), pic('p2', 1, 300, 400), pic('p3', 2, 400, 300)] },
    { name: 'texts', items: [{ key: 't1', kind: 'text', at: at(20), by: ['ana'], from: 'ben', words: 'Leave it crooked. That is how people will know we did it ourselves.', summaries: [] }] },
    { name: 'shipped', items: [{ key: 's1', kind: 'shipped', at: at(21), by: ['ana'], title: 'The order form is live', summaries: [] }] },
  ],
  removedCount: 2,
}
const removed = [{ key: 'x1', kind: 'photo', by: 'ben', at: at(22) }, { key: 'x2', kind: 'shipped', title: 'A draft of the price list', by: 'ana', at: at(22) }]
window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input)
  if (url.endsWith('/removed')) return Response.json({ removed })
  if (init?.method === 'DELETE') { const key = new URL(url, location.href).searchParams.get('key'); view = { ...view, account: null, accountPending: true, groups: view.groups.map((g) => ({ ...g, items: g.items.filter((i) => i.key !== key) })), removedCount: view.removedCount + 1 }; return Response.json({}) }
  if (url.includes('?before=')) return Response.json({ days: [], next: null })
  return Response.json(view)
}) as typeof fetch

const Home = ({ open }: { open?: string }) => <JourneyHome days={screen === 'empty' ? [] : days} next={screen === 'empty' ? null : '2031-03-30'} newDays={['2031-04-05', '2031-04-04']} openDay={open} />
const h1 = (words: string) => <h1 style={{ margin: '0 0 18px', fontFamily: 'var(--font-display)', fontWeight: 'var(--display-weight, 600)' as never, fontSize: 30, lineHeight: 1.15 }}>{words}</h1>
const router = { push() {}, replace() {}, refresh() {}, prefetch() {}, back() {}, forward() {} } as never
createRoot(document.getElementById('root')!).render(
  <AppRouterContext.Provider value={router}><PathnameContext.Provider value="/journey">
    <style>{appTheme({ bg: '#F7F8FA', ink: '#16202E', muted: '#6B7686', accent: '#2B5C9E', hairline: '#E2E6EC' })}</style>
    <Backdrop />
    <main style={{ maxWidth: 1180, margin: '0 auto', padding: '20px clamp(16px, 4vw, 40px) 60px' }}>
      <JourneyProvider config={{ apiBase: '/api/journey', pageBase: '/journey' }}>
        {screen === 'both' ? <>{h1('Journey')}<div style={{ display: 'grid', gridTemplateColumns: '340px minmax(0, 1fr)', gap: 36 }}><Home open="2031-04-05" /><JourneyDay view={view} names={NAMES} /></div></>
          : screen === 'day' || screen === 'pending' ? <JourneyDay view={view} names={NAMES} /> : <>{h1('Journey')}<Home /></>}
      </JourneyProvider>
    </main>
  </PathnameContext.Provider></AppRouterContext.Provider>)
