// Generates public/assets/moves.svg (one <symbol> per move, starting pose) from src/lib/poses.js.
// Runs automatically before `npm run build`.
import { writeFileSync, mkdirSync } from 'node:fs'
import { MOVES, segmentsFor } from '../src/lib/poses.js'

const symbols = Object.entries(MOVES)
  .map(([id, m]) => {
    const lines = segmentsFor(m.a)
      .map((s) => `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}"/>`)
      .join('')
    const head = `<circle cx="${m.a.head[0]}" cy="${m.a.head[1]}" r="6.5"/>`
    return `<symbol id="${id}" viewBox="0 0 100 100"><g stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none">${lines}${head}</g></symbol>`
  })
  .join('\n')

mkdirSync('public/assets', { recursive: true })
writeFileSync('public/assets/moves.svg', `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols}\n</svg>\n`)
console.log('sprite written:', Object.keys(MOVES).length, 'moves')
