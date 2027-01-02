// Turns Mavera's tokens into the format of the Design Tokens Community Group (2025.10), which Figma plugins,
// Style Dictionary and other tools read. https://www.designtokens.org/tr/2025.10/format/
// The format has no container units, em, ch, angles or filters, so those tokens stay in tokens.json and tokens.css.

const dimension = (v) => {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(v === '0' ? '0px' : v)
  return m && { value: Number(m[1]), unit: m[2] }
}

function colour(v) {
  const hex = /^#([0-9a-f]{6})$/i.exec(v)
  const rgba = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(v)
  const rgb = hex ? [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) : rgba?.slice(1, 4).map(Number)
  if (!rgb) return null
  const alpha = rgba?.[4] === undefined ? {} : { alpha: Number(rgba[4]) }
  return { colorSpace: 'srgb', components: rgb.map((c) => Number((c / 255).toFixed(4))), ...alpha, hex: `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}` }
}

/** "0 1px 2px #000, 0 0 0 1px …": one object per layer. */
function shadow(v) {
  const layers = v.split(/,\s*(?![^(]*\))/).map((layer) => {
    const [, lengths, c] = /^((?:-?[\d.]+(?:px)?\s+){2,4})(.+)$/.exec(layer)
    const [offsetX, offsetY, blur = '0', spread = '0'] = lengths.trim().split(/\s+/)
    return { color: colour(c), offsetX: dimension(offsetX), offsetY: dimension(offsetY), blur: dimension(blur), spread: dimension(spread) }
  })
  return layers.length === 1 ? layers[0] : layers
}

const curves = { ease: [0.25, 0.1, 0.25, 1], 'ease-in-out': [0.42, 0, 0.58, 1] }

/** The type and value of one token, or null when the format has no way to say it. */
function convert(family, name, v) {
  if (family === 'color') return { $type: 'color', $value: colour(v) }
  if (family === 'shadow') return { $type: 'shadow', $value: shadow(v) }
  if (family === 'easing') return { $type: 'cubicBezier', $value: curves[v] ?? v.match(/-?[\d.]+/g).map(Number) }
  if (family === 'duration') return { $type: 'duration', $value: { value: parseFloat(v), unit: v.endsWith('ms') ? 'ms' : 's' } }
  if (name.startsWith('weight-')) return { $type: 'fontWeight', $value: Number(v) }
  if (/^-?[\d.]+$/.test(v)) return { $type: 'number', $value: Number(v) }
  const length = dimension(v)
  return length && { $type: 'dimension', $value: length }
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

export function toDtcg(tokens) {
  const theme = tokens.color.themes[0].id
  const familyOf = Object.fromEntries(Object.entries(tokens).flatMap(([family, body]) => (body?.tokens ?? []).map((t) => [t.name, family])))
  const left = []
  const out = { $description: '' }

  for (const [family, body] of Object.entries(tokens)) {
    if (!body?.tokens) continue
    for (const t of body.tokens) {
      const v = String(typeof t.value === 'object' ? t.value[theme] : t.value)
      const alias = /^\{(.+)\}$/.exec(v)?.[1]
      const token = alias ? { $type: 'color', $value: `{${kebab(familyOf[alias])}.${alias}}` } : convert(family, t.name, v)
      if (!token) left.push(t.name)
      else (out[kebab(family)] ??= {})[t.name] = { ...token, $description: t.usage }
    }
  }

  out['font-family'] = {}
  for (const [key, stack] of Object.entries(tokens.type.families)) out['font-family'][key] = { $type: 'fontFamily', $value: stack.split(',').map((f) => f.trim().replaceAll('"', '')) }

  out.typography = {}
  for (const g of tokens.type.groups)
    for (const s of g.styles) {
      const size = parseFloat(s.fontSize)
      out.typography[s.name] = {
        $type: 'typography',
        $value: {
          fontFamily: `{font-family.${s.family ?? g.family}}`,
          fontSize: { value: size, unit: 'px' },
          fontWeight: Number(s.fontWeight ?? 400),
          // The format wants a multiple of the size here, and px rather than em for tracking
          lineHeight: s.lineHeight ? Number((/px$|^\d{2,}/.test(String(s.lineHeight)) ? parseFloat(s.lineHeight) / size : parseFloat(s.lineHeight)).toFixed(4)) : 1,
          letterSpacing: { value: s.letterSpacing ? Number((parseFloat(s.letterSpacing) * size).toFixed(4)) : 0, unit: 'px' },
        },
        $description: s.usage,
      }
    }

  const total = Object.keys(familyOf).length
  out.$description = `${tokens.name}: ${total - left.length} of ${total} tokens, in the Design Tokens Community Group format. Generated from tokens.json by npm run tokens. Left out, because the format has no unit for them: ${left.join(', ')}.`
  return { file: out, kept: total - left.length, total, left }
}
