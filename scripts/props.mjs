// Reads the props of a component from its TypeScript file, so the guidelines never repeat them by hand.
// It understands how this repository writes props: an interface, or an object type beside the parameters.
import { read } from './guidelines.mjs'

const OPEN = '([{<'
const CLOSE = ')]}>'

/** The text between the bracket at `from` and the one that closes it. */
function inside(s, from) {
  let depth = 0
  for (let i = from; i < s.length; i++) {
    if (s.startsWith('/*', i)) i = s.indexOf('*/', i) + 1
    else if (OPEN.includes(s[i])) depth++
    // The > of an arrow closes nothing
    else if (CLOSE.includes(s[i]) && !(s[i] === '>' && s[i - 1] === '=') && --depth === 0) return s.slice(from + 1, i)
  }
  return ''
}

const clean = (s) =>
  s
    .replace(/^\/\*\*|\*\/$|^\s*\* ?/gm, '')
    .replace(/\s+/g, ' ')
    .trim()

/** The members of an object type: name, type, whether it may be left out, and its comment. */
function members(body) {
  const list = []
  let rest = body.trim()
  while (rest) {
    const head = rest.match(/^(\/\*\*[\s\S]*?\*\/)?\s*(\w+)(\?)?:\s*/)
    if (!head) break
    rest = rest.slice(head[0].length)
    let depth = 0
    let end = 0
    for (; end < rest.length; end++) {
      if (OPEN.includes(rest[end])) depth++
      else if (CLOSE.includes(rest[end]) && rest[end - 1] !== '=') depth--
      else if (!depth && (rest[end] === ';' || (rest[end] === '\n' && !/^\s*\|/.test(rest.slice(end))))) break
    }
    list.push({ name: head[2], optional: !!head[3], type: clean(rest.slice(0, end)), note: clean(head[1] ?? '') })
    rest = rest.slice(end + 1).trim()
  }
  return list
}

/** The props of one component, or null when its type is more than an object, as Button's is. */
export function propsOf(name, file) {
  const source = read(file)
  const at = source.search(new RegExp(`export (?:function ${name}\\b|const ${name} = )`))
  if (at < 0) return null
  const params = inside(source, source.indexOf('(', source.indexOf(name, at)))
  if (!params.trim()) return []
  const type = params
    .slice(inside(params, 0).length + 2)
    .replace(/^\s*:\s*/, '')
    .trim()
  if (type.startsWith('{')) return members(inside(type, 0))
  const typeName = type.match(/^\w+/)?.[0]
  return interfaceOf(typeName, source)
}

function interfaceOf(typeName, source) {
  const own = source.match(new RegExp(`interface ${typeName}\\b(?:<[^{]*?>)?(?: extends (\\w+))? \\{`))
  if (!own) return null
  const body = (n) => members(inside(source, source.indexOf('{', source.search(new RegExp(`interface ${n}\\b`)))))
  return [...(own[1] ? body(own[1]) : []), ...body(typeName)]
}

/** The exported interfaces a component's props mention, such as the Column of a DataTable. */
export function shapesIn(props, file) {
  const source = read(file)
  const named = new Set(props.flatMap((p) => p.type.match(/\b[A-Z]\w+/g) ?? []))
  return [...named].filter((n) => source.includes(`export interface ${n}`)).map((n) => [n, interfaceOf(n, source)])
}
