// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// The look the screens keep (0.3.0), read from the sources so the old one cannot come back: no typed colour, nothing a
// person must read under 13 px, no capitals for style, no strings joined with
// middle dots, and no utility classes an app would have to generate.
const files = readdirSync(__dirname).filter((n) => /\.(tsx?|css)$/.test(n) && !n.includes('.test.'))
  .map((n) => ({ name: n, lines: readFileSync(join(__dirname, n), 'utf8').split('\n') }))
const found = (re: RegExp) => files.flatMap((f) => f.lines.flatMap((l, i) => (re.test(l) ? [`${f.name}:${i + 1}`] : [])))

describe('the look of the client screens', () => {
  it('finds the screens and their stylesheet', () => {
    expect(files.map((f) => f.name)).toEqual(expect.arrayContaining(['journey-home.tsx', 'journey-day.tsx', 'styles.css']))
  })
  it('no colour is typed', () => {
    expect(found(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|(?<![-\w])(?:white|black)(?![-\w])/)).toEqual([])
  })
  it('nothing a person must read is under 13 px', () => {
    const sizes = files.flatMap((f) => f.lines.flatMap((l) => [...l.matchAll(/font-size:\s*([\d.]+)px/g)].map((m) => Number(m[1]))))
    expect(sizes.length).toBeGreaterThan(3)
    expect(sizes.filter((n) => n < 13)).toEqual([])
  })
  it('no capitals for style, no middle dots, no utility classes, no underlined buttons', () => {
    expect(found(/\buppercase\b|text-transform|letter-spacing:\s*0\.[1-9]/)).toEqual([])
    expect(found(/·|\\u00b7|&middot;/)).toEqual([])
    expect(found(/className="[^"]*\b(?:mt|px|py|rounded|text|flex|min-h)-/)).toEqual([])
    expect(found(/<button[^>]*underline/)).toEqual([])
  })
})
