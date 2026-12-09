// Fails when any source file grows past 200 lines (project rule: keep modules small),
// or uses a canvas call older iPhones don't have.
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
      const text = readFileSync(p, 'utf8')
      const n = text.split('\n').length
      if (n > LIMIT) bad.push(`${p}: ${n} lines`)
      // ctx.roundRect needs Safari 16+; older iPhones froze on it. Use rrect() from render/shapes.
      if (/\.roundRect\(/.test(text)) bad.push(`${p}: uses ctx.roundRect, use rrect()`)
    }
  }
}
roots.forEach(walk)
if (bad.length) {
  console.error(bad.join('\n'))
  process.exit(1)
}
console.log(`All files are under ${LIMIT} lines.`)
