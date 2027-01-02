import { expect, test } from 'vitest'
import { products } from '../data/catalog'
import { searchProducts } from '../data/productSearch'
import { matchShades, questions, type Answers } from './shadeQuiz'

const all: Answers[] = questions.reduce<Answers[]>((list, q) => list.flatMap((a) => q.options.map((o) => ({ ...a, [q.id]: o.id }))), [{}])

test('every way through the quiz ends in two products for the place asked about', () => {
  for (const a of all) {
    const two = matchShades(products, a)
    expect(two).toHaveLength(2)
    expect(two.every((p) => p.category === (a.where === 'lips' ? 'lips' : 'face'))).toBe(true)
  }
})

test('each answer can change the result', () => {
  const first = (a: Answers) => matchShades(products, a)[0].id
  for (const q of questions) expect(all.some((a) => q.options.some((o) => first(a) !== first({ ...a, [q.id]: o.id })))).toBe(true)
})

test('matte asks for matte, and deep asks for the deepest', () => {
  expect(matchShades(products, { where: 'lips', tone: 'cool', depth: 'deep', finish: 'matte' })[0].id).toBe('lip-velvet-007')
  expect(matchShades(products, { where: 'lips', tone: 'cool', depth: 'light', finish: 'glow' })[0].id).toBe('lip-gloss-03')
})

test('search reads names, shades and claims in both languages', () => {
  expect(searchProducts(products, 'rosewood', 'en').map((p) => p.id)).toEqual(['lip-velvet-012'])
  expect(searchProducts(products, 'LIP gloss', 'en')[0].id).toBe('lip-gloss-03')
  expect(searchProducts(products, 'ruj', 'tr').length).toBeGreaterThan(0)
  expect(searchProducts(products, '  ', 'en')).toEqual([])
  expect(searchProducts(products, 'shampoo', 'en')).toEqual([])
})
