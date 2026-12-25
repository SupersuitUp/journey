#!/usr/bin/env node
// tsc builds the scripts and leaves the stylesheet behind: copy it beside the screens that import it.
import { copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
copyFileSync(at('src/client/styles.css'), at('dist/client/styles.css'))
