// Fails when any source file grows past 200 lines (project rule: keep modules small).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const LIMIT = 200
const roots = ['src', 'tests']
const bad = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(ts|vue|css)$/.test(name)) {
      const n = readFileSync(p, 'utf8').split('\n').length
      if (n > LIMIT) bad.push(`${p}: ${n}`)
    }
  }
}
roots.forEach(walk)
if (bad.length) {
  console.error(`Files over ${LIMIT} lines:\n` + bad.join('\n'))
  process.exit(1)
}
console.log(`All files are under ${LIMIT} lines.`)
