import type { SortState } from './SortTh'

/** Sorts rows by the value of the current column: numbers as numbers, words by the alphabet. */
export function sortRows<Row, K extends string>(rows: Row[], { key, desc }: SortState<K>, value: (row: Row, key: K) => number | string): Row[] {
  return [...rows].sort((a, b) => {
    const [x, y] = [value(a, key), value(b, key)]
    const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))
    return desc ? -c : c
  })
}
