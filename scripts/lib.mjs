// Shared drawing helpers. Text is converted to outlines because GitHub blocks
// web fonts inside README images.
import { readFileSync } from 'node:fs'

const load = (f) => JSON.parse(readFileSync(new URL(`./data/${f}`, import.meta.url)))
const FONT = load('glyphs.json')
export const PORTRAIT = load('portrait.json')

export const C = {
  ink: '#0a0a0a', raised: '#141416', dot: '#1f2023', dim: '#3a3b40', grey: '#77787e',
  text: '#f4f5f7', soft: '#b4b6bd', lime: '#d4ff3a', teal: '#8fc4c7', cyan: '#3fd6e6', edge: '#24474b',
}

const n = (v) => +v.toFixed(1)

export function measure(str, size, face = 'reg', track = 0) {
  const f = FONT[face]
  let w = 0
  for (let i = 0; i < str.length; i++) {
    const g = f.glyphs[str[i]]
    if (!g) throw new Error(`No glyph for "${str[i]}" in ${face}`)
    w += g[0] + (f.kern[str.slice(i, i + 2)] || 0) + track * f.upem
  }
  return (w * size) / f.upem
}

export function text(str, x, y, size, { face = 'reg', fill = C.text, track = 0, anchor = 'start' } = {}) {
  const f = FONT[face]
  const s = size / f.upem
  if (anchor === 'end') x -= measure(str, size, face, track)
  if (anchor === 'middle') x -= measure(str, size, face, track) / 2
  let d = ''
  for (let i = 0; i < str.length; i++) {
    const [adv, cmds] = f.glyphs[str[i]]
    for (const [, c, args] of cmds.matchAll(/([A-Z])([^A-Z]*)/g)) {
      const v = (args.match(/-?[\d.]+/g) || []).map(Number)
      if (c === 'H') d += `H${n(x + v[0] * s)}`
      else if (c === 'V') d += `V${n(y - v[0] * s)}`
      else d += c + v.map((q, k) => n(k % 2 ? y - q * s : x + q * s)).join(' ')
    }
    x += (adv + (f.kern[str.slice(i, i + 2)] || 0) + track * f.upem) * s
  }
  return `<path fill="${fill}" d="${d}"/>`
}

// Deterministic noise so rebuilds only differ when the data differs.
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Collects grid cells, merges horizontal runs, and emits one path per style.
export class Pixels {
  constructor(x, y, cell, gap = 1) { Object.assign(this, { x, y, cell, gap, layers: new Map() }) }
  set(cx, cy, fill, cls = '') {
    const k = `${fill}|${cls}`
    if (!this.layers.has(k)) this.layers.set(k, new Set())
    this.layers.get(k).add(`${cx},${cy}`)
    return this
  }
  rect(cx, cy, w, h, fill, cls) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(cx + i, cy + j, fill, cls)
    return this
  }
  sprite(rows, cx, cy, map, cls) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => map[ch] && this.set(cx + i, cy + j, map[ch], cls)))
    return this
  }
  toString() {
    const { x, y, cell, gap } = this
    const s = n(cell - gap)
    let out = ''
    for (const [k, set] of this.layers) {
      const [fill, cls] = k.split('|')
      let d = ''
      for (const p of set) {
        const [cx, cy] = p.split(',').map(Number)
        d += `M${n(x + cx * cell)} ${n(y + cy * cell)}h${s}v${s}h-${s}z`
      }
      out += `<path${cls ? ` class="${cls}"` : ''} fill="${fill}" d="${d}"/>`
    }
    return out
  }
}

export const cut = (x, y, w, h, c) => `M${x + c} ${y}H${x + w}V${y + h - c}L${x + w - c} ${y + h}H${x}V${y + c}Z`

export const dots = (id, step, size, fill = C.dot) =>
  `<pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><rect width="${size}" height="${size}" fill="${fill}"/></pattern>`

export function svg(w, h, title, css, body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title><style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs>${defs}</defs>${body}</svg>\n`
}

export const mark = (x, y, h) => {
  const s = h / 74
  return `<g transform="translate(${x} ${y}) scale(${n(s * 1000) / 1000}) translate(-36 -26)"><path fill="${C.text}" fill-rule="evenodd" d="M36 26H50V54H78L92 68V88L80 100H36ZM50 68V86H74L78 82V72L74 68Z"/><path fill="${C.lime}" d="M96 90h14v10h-14z"/></g>`
}
