// Generates one transparent product image per catalog item into public/products/.
// Stands in for the transparent PNG packshots a real Shopify catalog would serve.
// Usage: node scripts/render-products.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { products } = JSON.parse(readFileSync(join(root, 'src/data/catalog.json'), 'utf8'))
const out = join(root, 'public/products')
mkdirSync(out, { recursive: true })

const CASE = '#2A2233'
const CASE_HI = '#3B3147'
const GOLD = '#C9A96E'
const GOLD_HI = '#E3C994'

const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16))
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t))

const sheen = (x, y, w, h, rx = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#fff" opacity=".18"/>`
const word = (x, y, size = 11, fill = GOLD, rotate = 0) =>
  `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${size}" letter-spacing="1.5" fill="${fill}" text-anchor="middle"${rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : ''}>mavera</text>`

const shapes = {
  lipstick: (c) => `
    <rect x="88" y="188" width="64" height="112" rx="5" fill="${CASE}"/>
    ${sheen(94, 192, 8, 104)}
    <rect x="88" y="178" width="64" height="12" fill="${GOLD}"/>
    <rect x="96" y="128" width="48" height="52" fill="${GOLD_HI}"/>
    <rect x="96" y="128" width="10" height="52" fill="#fff" opacity=".25"/>
    <path d="M101 132 V84 L139 56 V132 Z" fill="${c}"/>
    <path d="M101 132 V84 L110 77 V132 Z" fill="#fff" opacity=".22"/>
    ${word(120, 262, 11, GOLD, -90)}`,
  lipliner: (c) => `
    <rect x="108" y="78" width="24" height="216" rx="3" fill="${CASE}"/>
    ${sheen(111, 80, 5, 210, 2)}
    <path d="M108 78 L132 78 L123 46 L117 46 Z" fill="#E8D3B5"/>
    <path d="M117 46 L123 46 L120 30 Z" fill="${c}"/>
    <rect x="108" y="268" width="24" height="6" fill="${GOLD}"/>
    ${word(120, 190, 10, GOLD, -90)}`,
  pencil: (c) => shapes.lipliner(c),
  gloss: (c) => `
    <rect x="100" y="122" width="40" height="172" rx="14" fill="${mix(c, '#ffffff', 0.15)}" opacity=".85"/>
    <rect x="100" y="122" width="40" height="172" rx="14" fill="none" stroke="${mix(c, CASE, 0.4)}" stroke-opacity=".35"/>
    ${sheen(106, 130, 7, 150, 3)}
    <rect x="103" y="38" width="34" height="88" rx="7" fill="${CASE}"/>
    <rect x="103" y="118" width="34" height="8" fill="${GOLD}"/>
    ${word(120, 220, 10, CASE, -90)}`,
  mascara: () => `
    <rect x="100" y="132" width="40" height="164" rx="16" fill="${CASE}"/>
    ${sheen(106, 140, 6, 140, 3)}
    <rect x="104" y="30" width="32" height="104" rx="13" fill="${CASE_HI}"/>
    <rect x="100" y="128" width="40" height="7" fill="${GOLD}"/>
    ${word(120, 222, 11, GOLD, -90)}`,
  eyeliner: (c) => `
    <rect x="108" y="62" width="24" height="234" rx="12" fill="${CASE}"/>
    ${sheen(112, 70, 4, 210, 2)}
    <path d="M110 64 Q120 20 130 64 Z" fill="${c}"/>
    <rect x="108" y="96" width="24" height="6" fill="${GOLD}"/>
    ${word(120, 200, 10, GOLD, -90)}`,
  palette: (c) => {
    const pans = []
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 3; k++) {
        const t = (r * 3 + k) / 8
        const col = mix(mix(c, '#F2D4C2', 1 - t), '#2A1E25', t * 0.55)
        pans.push(`<rect x="${52 + k * 48}" y="${92 + r * 48}" width="40" height="40" rx="6" fill="${col}"/>`)
      }
    return `
    <rect x="34" y="62" width="172" height="196" rx="14" fill="${CASE}"/>
    ${pans.join('')}
    ${word(120, 244, 12)}`
  },
  foundation: (c) => `
    <rect x="76" y="122" width="88" height="172" rx="12" fill="${c}"/>
    <rect x="76" y="122" width="88" height="172" rx="12" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
    ${sheen(84, 132, 12, 150, 5)}
    <rect x="104" y="96" width="32" height="28" fill="${CASE}"/>
    <rect x="92" y="70" width="56" height="28" rx="6" fill="${CASE}"/>
    <rect x="146" y="79" width="24" height="9" rx="3" fill="${CASE}"/>
    <rect x="104" y="96" width="32" height="5" fill="${GOLD}"/>
    ${word(120, 262, 12, CASE)}`,
  concealer: (c) => `
    <rect x="102" y="112" width="36" height="182" rx="8" fill="${c}"/>
    ${sheen(107, 120, 6, 160, 3)}
    <rect x="104" y="40" width="32" height="76" rx="6" fill="${CASE}"/>
    <rect x="102" y="110" width="36" height="6" fill="${GOLD}"/>
    ${word(120, 236, 10, CASE, -90)}`,
  blush: (c) => `
    <circle cx="120" cy="160" r="96" fill="${CASE}"/>
    <circle cx="120" cy="160" r="96" fill="none" stroke="${GOLD}" stroke-width="3"/>
    <circle cx="120" cy="160" r="72" fill="${c}"/>
    ${[0, 72, 144, 216, 288]
      .map((a) => {
        const r = (a * Math.PI) / 180
        return `<ellipse cx="${120 + Math.cos(r) * 30}" cy="${160 + Math.sin(r) * 30}" rx="20" ry="11" transform="rotate(${a} ${120 + Math.cos(r) * 30} ${160 + Math.sin(r) * 30})" fill="#fff" opacity=".16"/>`
      })
      .join('')}
    <circle cx="120" cy="160" r="9" fill="#fff" opacity=".2"/>`,
  cleanser: (c) => `
    <path d="M78 40 H162 L146 236 H94 Z" fill="${mix(c, '#ffffff', 0.55)}"/>
    <rect x="76" y="32" width="88" height="14" rx="2" fill="${mix(c, '#ffffff', 0.35)}"/>
    ${sheen(86, 54, 10, 160, 4)}
    <rect x="96" y="236" width="48" height="58" rx="8" fill="${CASE}"/>
    <rect x="96" y="236" width="48" height="6" fill="${GOLD}"/>
    ${word(120, 150, 13, CASE)}`,
  toner: (c) => `
    <rect x="84" y="96" width="72" height="198" rx="18" fill="${mix(c, '#ffffff', 0.4)}"/>
    <rect x="84" y="150" width="72" height="144" rx="18" fill="${c}" opacity=".55"/>
    ${sheen(92, 106, 9, 170, 4)}
    <rect x="100" y="54" width="40" height="46" rx="6" fill="${CASE}"/>
    <rect x="100" y="94" width="40" height="6" fill="${GOLD}"/>
    ${word(120, 228, 12, CASE)}`,
  serum: (c) => `
    <rect x="80" y="150" width="80" height="144" rx="16" fill="${c}"/>
    ${sheen(88, 160, 10, 120, 4)}
    <rect x="96" y="120" width="48" height="34" rx="4" fill="${GOLD}"/>
    <rect x="96" y="120" width="10" height="34" fill="#fff" opacity=".3"/>
    <ellipse cx="120" cy="96" rx="18" ry="28" fill="${CASE}"/>
    ${word(120, 236, 12, CASE)}`,
  cream: (c) => `
    <rect x="48" y="172" width="144" height="110" rx="16" fill="${mix(c, '#ffffff', 0.45)}"/>
    ${sheen(58, 182, 12, 88, 5)}
    <rect x="42" y="128" width="156" height="50" rx="10" fill="${CASE}"/>
    <rect x="42" y="170" width="156" height="6" fill="${GOLD}"/>
    ${word(120, 240, 14, CASE)}`,
}

for (const p of products) {
  const draw = shapes[p.kind]
  if (!draw) throw new Error(`No drawing for kind "${p.kind}" (${p.id})`)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320" role="img" aria-label="${p.title} ${p.shade.name}">${draw(p.shade.hex)}</svg>\n`
  writeFileSync(join(out, `${p.id}.svg`), svg)
}
console.log(`Rendered ${products.length} product images`)
