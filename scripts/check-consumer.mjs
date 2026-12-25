#!/usr/bin/env node
// Builds test/consumer, a minimal Next.js 16 + Tailwind 4 app that installs this package the way
// an app does: from the packed tarball, not from the source tree. A package whose tests pass but
// which breaks an app's build (a lost 'use client', a server import reaching the client entry,
// a stylesheet the bundler never takes) fails here, before it is published.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// One class of the package's own stylesheet and one of the library's, so finding both proves the app's bundler took them.
const CLASSES = ['.jr-day', '.ss-rows']

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const APP = join(ROOT, 'test/consumer')
const PACK = join(APP, '.pack')
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: 'inherit' })

rmSync(PACK, { recursive: true, force: true })
mkdirSync(PACK)
run('npm', ['pack', '--pack-destination', PACK], ROOT)
const tgz = readdirSync(PACK).find((f) => f.endsWith('.tgz'))
if (!tgz) { console.error('npm pack produced no tarball'); process.exit(1) }
run('npm', ['install', '--no-audit', '--no-fund'], APP)
run('npm', ['install', '--no-save', '--no-audit', '--no-fund', join(PACK, tgz)], APP)
rmSync(join(APP, '.next'), { recursive: true, force: true })
run('npx', ['next', 'build'], APP)

const static_ = join(APP, '.next/static')
const css = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? css(p) : n.endsWith('.css') ? [readFileSync(p, 'utf8')] : [] })
const built = existsSync(static_) ? css(static_).join('\n') : ''
const missing = CLASSES.filter((c) => !built.includes(c))
if (missing.length) { console.error(`the built CSS lacks ${missing.join(', ')}: the bundler did not take the stylesheets`); process.exit(1) }
console.log('the consumer app built against the packed package')
