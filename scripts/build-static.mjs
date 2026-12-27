// Hero, project strips and link buttons. Run: node scripts/build-static.mjs
import { writeFileSync } from 'node:fs'
import { C, PORTRAIT, Pixels, cut, dots, mark, measure, rng, svg, text } from './lib.mjs'

const save = (f, s) => { writeFileSync(new URL(`../assets/${f}`, import.meta.url), s); console.log(f, (s.length / 1024).toFixed(0) + ' KB') }

/* ---------- hero ---------- */
const TONES = [null, '#263638', '#456062', '#6c9699', '#a5dadd']

function portrait(x, y, cell) {
  const W = PORTRAIT[0].length, H = PORTRAIT.length
  // Bands that slip sideways for a moment, like a bad video signal.
  const slip = [[17, 21, 'ga'], [21, 24, 'gb'], [52, 57, 'gb'], [57, 60, 'ga'], [82, 85, 'ga']]
  const base = new Pixels(x, y, cell, .7)
  const bands = Object.fromEntries(['ga', 'gb'].map((k) => [k, new Pixels(x, y, cell, .7)]))
  const spark = new Pixels(x, y, cell, .7)
  const r = rng(7)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = +PORTRAIT[j][i]
    if (!t) continue
    const b = slip.find(([a, z]) => j >= a && j < z)
    ;(b ? bands[b[2]] : base).set(i, j, TONES[t])
    if (r() < .004) { const c = 's' + ((r() * 4) | 0); spark.set(i, j, C.lime, c); if (i + 1 < W) spark.set(i + 1, j, C.lime, c) }
  }
  return `${base}<g class="ga">${bands.ga}</g><g class="gb">${bands.gb}</g>${spark}`
}

const HERO_CSS = `.ga{animation:a 9s steps(1) infinite}.gb{animation:b 9s steps(1) infinite}
@keyframes a{0%,61%,65%,100%{transform:none}62%{transform:translateX(18px)}63%{transform:translateX(-9px)}64%{transform:translateX(5px)}}
@keyframes b{0%,61%,65%,100%{transform:none}62%{transform:translateX(-14px)}63%{transform:translateX(22px)}64%{transform:translateX(-5px)}}
.s0,.s1,.s2,.s3{animation:s 5s steps(1) infinite}.s1{animation-delay:-1.3s}.s2{animation-delay:-2.6s}.s3{animation-delay:-3.8s}
@keyframes s{0%{opacity:1}34%,100%{opacity:0}}
.scan{animation:c 7s linear infinite}@keyframes c{from{transform:translateY(-60px)}to{transform:translateY(var(--h))}}
.on{animation:o 1.6s steps(1) infinite}@keyframes o{50%{opacity:.25}}`

function headline(x, y, size, lead) {
  const o = { face: 'semi', track: -.035 }
  const w1 = measure('I build ', size, 'semi', -.035), w2 = measure('AI products', size, 'semi', -.035)
  const p = size * .13, bx = x + w1 + p * .4
  return text('I build', x, y, size, o)
    + `<path fill="${C.lime}" d="${cut(bx, y - size * .86, w2 + p * 2, size * 1.13, size * .16)}"/>`
    + text('AI products', bx + p, y, size, { ...o, fill: C.ink })
    + text(',', bx + w2 + p * 2.2, y, size, o)
    + text('end to end.', x, y + lead, size, o)
}

function hero(mobile) {
  const W = mobile ? 600 : 1200, H = mobile ? 1010 : 600, c = mobile ? 28 : 36
  const L = mobile ? 40 : 60
  const cell = mobile ? 5 : 5.3
  const px = mobile ? 62 : 664, py = mobile ? 470 : 74
  const lines = mobile
    ? ['Tech Lead at Jangkar Arunika Luminara.', 'I design the architecture, write the code', 'and lead the team that ships it.']
    : ['Tech Lead at Jangkar Arunika Luminara.', 'I design the architecture, write the code,', 'build the AI in and lead the team that ships it.']
  const hs = mobile ? 59 : 74, hy = mobile ? 192 : 262, ld = hs * 1.13
  const ss = mobile ? 26 : 27
  const sy = hy + ld + (mobile ? 62 : 68)
  const mono = { face: 'mono', fill: C.soft, anchor: 'end' }
  const coord = '-6.71, 108.56', ms = mobile ? 20 : 21, my = mobile ? 74 : 58, mx = W - L
  const defs = dots('d', 22, 2.5) + `<clipPath id="p"><path d="${cut(1, 1, W - 2, H - 2, c)}"/></clipPath>
<linearGradient id="b" x2="0" y2="1"><stop stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".15"/></linearGradient>
<pattern id="l" width="6" height="5" patternUnits="userSpaceOnUse"><path fill="#000" fill-opacity=".28" d="M0 0h6v1.5H0z"/></pattern>`
  const body = `<g clip-path="url(#p)"><path fill="${C.ink}" d="M0 0h${W}v${H}H0z"/><path fill="url(#d)" d="M0 0h${W}v${H}H0z"/>
${portrait(px, py, cell)}<g style="--h:${H}px"><path class="scan" fill="url(#b)" d="M0 0h${W}v60H0z"/></g><path fill="url(#l)" d="M0 0h${W}v${H}H0z"/></g>
<path fill="none" stroke="${C.edge}" stroke-width="2" d="${cut(1, 1, W - 2, H - 2, c)}"/>
${mark(L, mobile ? 48 : 56, 40)}${text('Brian', L + 54, mobile ? 82 : 90, 30, { face: 'semi', track: -.01 })}
${text(coord, mx, my, ms, mono)}${text('CRB', mx - measure(coord + ' ', ms, 'mono'), my, ms, { ...mono, fill: C.cyan })}
${headline(L, hy, hs, ld)}${lines.map((t, i) => text(t, L, sy + i * ss * 1.45, ss, { fill: C.soft })).join('')}
${mobile ? '' : `<path class="on" fill="${C.lime}" d="M${L} ${H - 68}h13v13h-13z"/>${text('Cirebon, Indonesia', L + 28, H - 53, 24)}`}`
  return svg(W, H, 'Brian. I build AI products, end to end. Tech Lead at Jangkar Arunika Luminara, based in Cirebon, Indonesia.', HERO_CSS, body, defs)
}
save('hero.svg', hero(false)); save('hero-mobile.svg', hero(true))

/* ---------- project strips ---------- */
const CAT = ['X.........X', 'XX.......XX', 'XXXXXXXXXXX', 'XXXXXXXXXXX', 'XXEEXXXEEXX', 'XXEEXXXEEXX', 'XXXXXNXXXXX', 'XXXXXXXXXXX', '.XXXXXXXXX.']
const COLS = 38, ROWS = 17

const ART = {
  mengai(p) {
    const cat = (x, y, fill, cls) => {
      p.sprite(CAT, x, y, { X: fill, N: C.ink, E: C.ink })
      CAT.forEach((r, j) => [...r].forEach((ch, i) => ch === 'E' && p.set(x + i, y + j, C.lime, cls)))
    }
    cat(1, 5, C.dim, 'k1'); cat(26, 5, C.dim, 'k2'); cat(13, 3, '#d9dade', 'k0')
    p.rect(13, 12, 11, 1, '#d9dade').rect(0, 14, COLS, 1, C.grey)
    p.rect(17, 13, 3, 1, C.lime, 'k3')
    return `.k0,.k1,.k2{animation:k 5s steps(1) infinite}.k1{animation-delay:-1.7s}.k2{animation-delay:-3.1s}@keyframes k{0%,94%,100%{opacity:1}95%{opacity:0}}.k3{animation:t 1s steps(1) infinite}@keyframes t{50%{opacity:.2}}`
  },
  bye30fps(p) {
    // Grey blocks are the frames the console draws, lime ones are generated.
    const N = 7, dur = 2.8
    let css = `.f{animation:f ${dur}s steps(1) infinite}.g{animation:f ${dur}s steps(1) infinite}@keyframes f{0%{opacity:1}22%{opacity:.45}44%,100%{opacity:.16}}`
    for (let i = 0; i < N; i++) {
      const x = 1 + i * 5.33 | 0, y = Math.round(11 - 9 * Math.sin((Math.PI * (i + .35)) / (N - .3)))
      p.rect(x, y, 4, 4, i % 2 ? C.lime : '#d9dade', `f f${i}`)
      css += `.f${i}{animation-delay:${(-dur + (i * dur) / N).toFixed(2)}s}`
    }
    p.rect(0, 16, COLS, 1, C.dim)
    return css
  },
  padelparty(p) {
    // The court from above, and one rally.
    p.rect(1, 1, 36, 1, C.grey).rect(1, 15, 36, 1, C.grey).rect(1, 1, 1, 15, C.grey).rect(36, 1, 1, 15, C.grey)
    p.rect(8, 2, 1, 13, C.dim).rect(29, 2, 1, 13, C.dim).rect(9, 8, 20, 1, C.dim)
    for (let j = 0; j < 17; j++) p.set(18, j, '#d9dade').set(19, j, j % 2 ? C.dim : '#d9dade')
    for (const [x, y] of [[4, 4], [5, 11], [32, 5], [31, 12]]) p.rect(x, y, 2, 2, C.teal)
    const path = [[7, 11], [11, 9], [15, 7], [21, 6], [25, 5], [30, 5], [25, 8], [21, 10], [15, 11], [11, 12]]
    path.forEach(([x, y], i) => p.rect(x, y, 2, 2, C.lime, `b b${i}`))
    return `.b{animation:b 3s steps(1) infinite}@keyframes b{0%{opacity:1}10%{opacity:.45}20%{opacity:.2}30%,100%{opacity:0}}`
      + path.map((_, i) => `.b${i}{animation-delay:${(i * .3 - 3).toFixed(1)}s}`).join('')
  },
  bisaielts(p) {
    // Four skills, each a band filling up, and the tutor's speech bubble.
    const bands = [15, 12, 17, 10]
    bands.forEach((v, i) => {
      const y = 2 + i * 4
      p.rect(1, y, 19, 2, C.dot).rect(1, y, v, 2, i === 2 ? C.lime : '#d9dade').rect(v - 1, y, 2, 2, i === 2 ? C.lime : C.teal, `q q${i}`)
    })
    p.rect(24, 2, 12, 1, C.grey).rect(24, 11, 12, 1, C.grey).rect(23, 3, 1, 8, C.grey).rect(36, 3, 1, 8, C.grey)
    p.rect(26, 12, 2, 1, C.grey).rect(25, 13, 2, 1, C.grey)
    for (let i = 0; i < 3; i++) p.rect(26 + i * 3, 6, 2, 2, C.lime, `d d${i}`)
    return `.q{animation:q 2.4s steps(1) infinite}@keyframes q{50%{opacity:.25}}.q1{animation-delay:-.6s}.q2{animation-delay:-1.2s}.q3{animation-delay:-1.8s}.d{animation:d 1.5s steps(1) infinite}@keyframes d{0%{opacity:1}34%,100%{opacity:.25}}.d1{animation-delay:.3s}.d2{animation-delay:.6s}`
  },
  clobuket(p) {
    const FL = ['..PP..', '.PPPP.', 'PPYYPP', 'PPYYPP', '.PPPP.', '..PP..']
    const flower = (x, y, c, cls) => p.sprite(FL, x, y, { P: c, Y: c === C.lime ? C.ink : C.lime }, cls)
    // Stems meet at the ribbon, the wrap opens upward.
    for (let i = 0; i < 5; i++) p.rect(12 + i, 7 + i, 14 - i * 2, 1, i % 2 ? C.dim : '#4a4b51')
    p.rect(16, 12, 6, 1, C.lime).rect(15, 13, 2, 1, C.lime).rect(21, 13, 2, 1, C.lime)
    p.rect(17, 13, 4, 2, C.dim).rect(16, 15, 6, 1, C.dim)
    flower(9, 2, C.teal, 'v1'); flower(23, 2, C.teal, 'v2'); flower(16, 1, '#d9dade', 'v0')
    ;[[3, 4, 0], [5, 11, 1], [33, 9, 2], [31, 14, 0], [2, 14, 2], [35, 3, 1]].forEach(([x, y, k]) => p.set(x, y, C.lime, `z z${k}`))
    return `.z{animation:z 3s steps(1) infinite}@keyframes z{40%,100%{opacity:.1}}.z1{animation-delay:-1s}.z2{animation-delay:-2s}`
  },
  plforecast(p) {
    // Many seasons start at the same point and spread out. One of them is played.
    const r = rng(38), hit = new Map()
    for (let s = 0; s < 260; s++) {
      let y = 8
      for (let x = 1; x < 30; x++) { y += (r() - .5) * 1.25; const k = `${x},${Math.max(1, Math.min(15, Math.round(y)))}`; hit.set(k, (hit.get(k) || 0) + 1) }
    }
    for (const [k, v] of hit) { const [x, y] = k.split(',').map(Number); p.set(x, y, v > 90 ? '#d9dade' : v > 45 ? '#8a8b91' : v > 18 ? '#55565c' : '#2c2d31') }
    const one = [8, 8, 7, 7, 8, 7, 6, 6, 7, 6, 5, 5, 6, 5, 5, 4, 4, 5, 4, 4, 3, 4, 3, 3, 4, 3, 3, 2, 3]
    one.forEach((y, i) => p.set(i + 1, y, C.lime, `u u${(i / 3) | 0}`))
    ;[2, 4, 6, 5, 4, 3, 2, 1].forEach((w, i) => p.rect(32, 1 + i * 2, w, 1, i === 1 ? C.lime : C.teal))
    let css = `.u{animation:u 5s steps(1) infinite}@keyframes u{0%{opacity:0}14%,100%{opacity:1}}`
    for (let i = 0; i < 10; i++) css += `.u${i}{animation-delay:${(-5 + i * .12).toFixed(2)}s}`
    return css
  },
  duitrack(p) {
    const inn = [6, 8, 7, 10, 9, 13], out = [4, 5, 8, 6, 5, 7]
    inn.forEach((v, i) => {
      const x = 1 + i * 6
      p.rect(x, 16 - v, 2, v, C.lime, i === 5 ? 'm' : '')
      p.rect(x + 2, 16 - out[i], 2, out[i], C.grey)
    })
    p.rect(0, 16, COLS, 1, C.dim)
    return `.m{animation:m 2.4s steps(1) infinite}@keyframes m{50%{opacity:.55}}`
  },
}

const PROJECTS = [
  ['padelparty', 'PadelParty', 'Web, Android, iOS', ['AI padel platform with match highlights,', 'coaching reports and game scoring.']],
  ['bye30fps', 'Bye30FPS', 'Rust', ['A native Mac app that plays PS5 games', 'locked at 30 fps in 60, live.']],
  ['bisaielts', 'BisaIELTS', 'TypeScript', ['Free IELTS app for all four skills,', 'with mock tests and an AI tutor.']],
  ['clobuket', 'CloBuket', 'E-commerce', ['Online florist in Bandung. Build your own', 'bouquet, pay, same day delivery.']],
  ['plforecast', 'PL Forecast Simulation', 'Rust, WebGPU', ['The Premier League season played out', '200,000 times, with matches in 3D.']],
  ['mengai', 'MengAI', 'TypeScript', ['An AI company where every agent is', 'a cat. They plan, hire, review and ship.']],
  ['duitrack', 'Duitrack', 'Rust', ['Personal finance for macOS. Offline,', '13 MB, one native binary.']],
]

function strip([id, name, tech, desc], mobile) {
  const W = mobile ? 600 : 1200, H = mobile ? 414 : 226, c = 22, cell = mobile ? 13.4 : 10.4
  const aw = COLS * cell, ah = ROWS * cell, ax = mobile ? (W - aw) / 2 : 32, ay = mobile ? 24 : (H - ah) / 2
  const p = new Pixels(ax, ay, cell, 1.6)
  const grid = new Pixels(ax, ay, cell, cell - 3)
  for (let j = 1; j < ROWS; j += 3) for (let i = 1; i < COLS; i += 3) grid.set(i, j, C.dot)
  const css = ART[id](p)
  const tx = mobile ? 40 : 490, ty = mobile ? 304 : 82
  const fits = tx + measure(name, mobile ? 40 : 44, 'semi', -.025) + 24 + measure(tech, mobile ? 22 : 24) < W - 40
  const body = `<path fill="${C.ink}" stroke="#26272b" stroke-width="2" d="${cut(1, 1, W - 2, H - 2, c)}"/>${grid}${p}
${text(name, tx, ty, mobile ? 40 : 44, { face: 'semi', track: -.025 })}
${fits ? text(tech, W - 40, ty, mobile ? 22 : 24, { fill: C.teal, anchor: 'end' }) : ''}
${desc.map((t, i) => text(t, tx, ty + (mobile ? 40 : 52) + i * (mobile ? 33 : 38), mobile ? 25 : 28, { fill: C.soft })).join('')}`
  return svg(W, H, `${name}, ${tech}. ${desc.join(' ')}`, css, body)
}
for (const p of PROJECTS) { save(`${p[0]}.svg`, strip(p, false)); save(`${p[0]}-mobile.svg`, strip(p, true)) }

/* ---------- buttons ---------- */
for (const [f, label, hot] of [['site', 'adefebrian.com', 1], ['linkedin', 'LinkedIn'], ['x', 'X'], ['email', 'Email']]) {
  const w = Math.round(measure(label, 16, 'semi') + 40), h = 44
  save(`btn-${f}.svg`, svg(w, h, label, '', `<path fill="${hot ? C.lime : C.ink}" stroke="${hot ? C.lime : '#3a3b40'}" d="${cut(.5, .5, w - 1, h - 1, 9)}"/>${text(label, 20, 27.6, 16, { face: 'semi', fill: hot ? C.ink : C.text })}`))
}
