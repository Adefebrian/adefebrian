// Draws the last year of contributions as a night skyline, one building per week.
// In GitHub Actions it asks the API. Locally it falls back to the saved snapshot.
import { readFileSync, writeFileSync } from 'node:fs'
import { C, Pixels, cut, dots, rng, svg, text } from './lib.mjs'

const SNAP = new URL('./data/contributions.json', import.meta.url)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

async function load() {
  const { GITHUB_TOKEN: token, GITHUB_REPOSITORY_OWNER: login } = process.env
  if (!token) return JSON.parse(readFileSync(SNAP))
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      query: 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{firstDay contributionDays{contributionCount}}}}}}',
      variables: { login },
    }),
  })
  const json = await res.json()
  const cal = json.data?.user?.contributionsCollection?.contributionCalendar
  if (!cal) throw new Error(`GitHub API: ${JSON.stringify(json.errors ?? json)}`)
  const data = {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w) => [w.firstDay, w.contributionDays.reduce((a, d) => a + d.contributionCount, 0)]),
  }
  writeFileSync(SNAP, JSON.stringify(data) + '\n')
  return data
}

function city({ total, weeks }, mobile) {
  const W = mobile ? 600 : 1200, H = mobile ? 420 : 470, L = mobile ? 34 : 60
  const cell = mobile ? 5 : 5, bw = mobile ? 2 : 4
  const x0 = (W - weeks.length * bw * cell) / 2, ground = mobile ? 362 : 408
  const rows = mobile ? 38 : 46
  const max = Math.max(...weeks.map((w) => w[1]), 1), peak = weeks.findIndex((w) => w[1] === max)
  const p = new Pixels(x0, ground - rows * cell, cell, 1)
  const r = rng(26)
  const body = weeks.map(([, v], i) => {
    const h = v ? Math.max(2, Math.round((v / max) ** .72 * rows)) : 0, x = i * bw, hot = i === peak
    const shade = ['#2a2c31', '#33353b', '#24262a'][i % 3]
    for (let j = 0; j < h; j++) for (let k = 0; k < bw; k++) {
      const top = j === h - 1
      const win = mobile ? k === i % 2 && j % 2 === 1 : (k === 1 || k === 2) && j % 2 === 1
      let f = shade, cls = ''
      if (hot) f = top || (win && r() < .8) ? C.lime : '#4d5a1e'
      else if (top) f = '#5b7f82'
      else if (win && r() < .5) { f = r() < .14 ? C.lime : '#8fc4c7'; if (r() < .3) cls = 'w' + ((r() * 4) | 0) }
      p.set(x + k, rows - 1 - j, f, cls)
    }
    return h
  })
  // Labels
  let labels = '', prev = -1, lastX = -99
  weeks.forEach(([d], i) => {
    const m = +d.slice(5, 7) - 1
    if (m !== prev && i < weeks.length - 2) {
      const x = x0 + i * bw * cell
      if ((prev !== -1 || +d.slice(8) < 8) && x - lastX > (mobile ? 78 : 50)) { labels += text(MONTHS[m], x, ground + (mobile ? 32 : 36), mobile ? 19 : 20, { fill: C.grey }); lastX = x }
      prev = m
    }
  })
  const px = x0 + (peak + .5) * bw * cell, py = ground - body[peak] * cell - 14
  const rain = rng(4), drops = [0, 1, 2].map((g) => {
    let d = ''
    for (let i = 0; i < (mobile ? 14 : 26); i++) { const x = Math.round(rain() * W / 5) * 5, y = Math.round(rain() * H / 5) * 5; for (const o of [0, -H]) d += `M${x} ${y + o}h2v${10 + g * 5}h-2z` }
    return `<path class="r r${g}" fill="${C.teal}" fill-opacity="${.1 + g * .06}" d="${d}"/>`
  }).join('')
  const fmt = total.toLocaleString('en-US')
  const css = `.r{animation:r 3s linear infinite}.r1{animation-duration:2.2s}.r2{animation-duration:1.6s}@keyframes r{to{transform:translateY(${H}px)}}
.w0,.w1,.w2,.w3{animation:w 8s steps(1) infinite}.w1{animation-delay:-2.3s}.w2{animation-delay:-4.1s}.w3{animation-delay:-6.6s}@keyframes w{0%,100%{opacity:1}55%{opacity:.25}80%{opacity:1}}
.fly{animation:y 26s linear infinite}@keyframes y{from{transform:translateX(-60px)}to{transform:translateX(${W + 60}px)}}`
  const fy = mobile ? 172 : 176
  return svg(W, H, `${fmt} contributions in the last year, drawn as a city. Every building is one week. The tallest week had ${max}.`, css,
    `<g clip-path="url(#p)"><path fill="${C.ink}" d="M0 0h${W}v${H}H0z"/><path fill="url(#d)" d="M0 0h${W}v${ground}H0z"/>${drops}
<g class="fly"><path fill="${C.soft}" d="M0 ${fy}h20v4H0zM5 ${fy - 5}h10v4H5z"/><path fill="${C.lime}" d="M20 ${fy}h5v4h-5z"/><path fill="${C.lime}" fill-opacity=".3" d="M25 ${fy + 1}h22v2H25z"/></g>
${p}<path fill="${C.ink}" d="M0 ${ground}h${W}v${H}H0z"/><path fill="${C.dim}" d="M0 ${ground}h${W}v2H0z"/></g>
<path fill="none" stroke="${C.edge}" stroke-width="2" d="${cut(1, 1, W - 2, H - 2, mobile ? 24 : 32)}"/>
${text(`${fmt} contributions`, L, mobile ? 68 : 82, mobile ? 38 : 44, { face: 'semi', track: -.025 })}
${text('Every building is one week of the last year.', L, mobile ? 104 : 122, mobile ? 23 : 27, { fill: C.soft })}
${text(`${max}`, Math.min(px, W - 60), py, mobile ? 22 : 24, { face: 'semi', fill: C.lime, anchor: 'middle' })}${labels}`,
    dots('d', 22, 2.5) + `<clipPath id="p"><path d="${cut(1, 1, W - 2, H - 2, mobile ? 24 : 32)}"/></clipPath>`)
}

const data = await load()
for (const m of [false, true]) writeFileSync(new URL(`../assets/city${m ? '-mobile' : ''}.svg`, import.meta.url), city(data, m))
console.log(`city: ${data.total} contributions, ${data.weeks.length} weeks`)
