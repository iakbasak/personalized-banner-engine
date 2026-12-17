import { useLayoutEffect, useRef, useState } from 'react'

export interface TrendPoint {
  date: Date
  ctr: number
  holdoutCtr: number
}

const H = 220
const PAD = { top: 14, right: 92, bottom: 26, left: 40 }
const fmtDay = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

/**
 * Daily click-through: personalised against holdout. Two lines on one axis,
 * named at their ends, with a crosshair that reads both values for a day.
 */
export function TrendChart({ data }: { data: TrendPoint[] }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(800)
  const [hover, setHover] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(320, e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const max = Math.ceil(Math.max(...data.map((d) => Math.max(d.ctr, d.holdoutCtr))) + 0.5)
  const ticks = Array.from({ length: 5 }, (_, i) => (max / 4) * i)
  const iw = w - PAD.left - PAD.right
  const ih = H - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw)
  const y = (v: number) => PAD.top + ih - (v / max) * ih
  const path = (k: 'ctr' | 'holdoutCtr') => data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[k]).toFixed(1)}`).join('')
  const step = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(iw / 90))))
  const last = data.length - 1

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left) / r.width) * last)
    setHover(Math.min(last, Math.max(0, i)))
  }
  const h = hover !== null ? data[hover] : null

  return (
    <div className="trend" ref={box}>
      <svg width={w} height={H} role="group" aria-label={`Click-through per day, ${fmtDay(data[0].date)} to ${fmtDay(data[last].date)}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="trend__grid" x1={PAD.left} x2={PAD.left + iw} y1={y(t)} y2={y(t)} />
            <text className="trend__tick" x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
              {t % 1 ? t.toFixed(1) : t}%
            </text>
          </g>
        ))}
        {data.map((d, i) =>
          i % step === 0 || i === last ? (
            <text key={i} className="trend__tick" x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}>
              {fmtDay(d.date)}
            </text>
          ) : null,
        )}
        <path className="trend__line trend__line--holdout" d={path('holdoutCtr')} />
        <path className="trend__line" d={path('ctr')} />
        <text className="trend__end" x={x(last) + 8} y={y(data[last].ctr)} dy="0.32em">
          Personalised
        </text>
        <text className="trend__end trend__end--holdout" x={x(last) + 8} y={y(data[last].holdoutCtr)} dy="0.32em">
          Holdout
        </text>
        {h && hover !== null && (
          <g>
            <line className="trend__cross" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + ih} />
            <circle className="trend__dot trend__dot--holdout" cx={x(hover)} cy={y(h.holdoutCtr)} r={4} />
            <circle className="trend__dot" cx={x(hover)} cy={y(h.ctr)} r={4} />
          </g>
        )}
        <rect
          x={PAD.left}
          y={PAD.top}
          width={iw}
          height={ih}
          fill="transparent"
          tabIndex={0}
          role="slider"
          aria-label="Day"
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={hover ?? last}
          aria-valuetext={`${fmtDay(data[hover ?? last].date)}: ${data[hover ?? last].ctr.toFixed(1)}% personalised, ${data[hover ?? last].holdoutCtr.toFixed(1)}% holdout`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          onFocus={() => setHover(last)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setHover((v) => Math.max(0, (v ?? last) - 1))
            if (e.key === 'ArrowRight') setHover((v) => Math.min(last, (v ?? 0) + 1))
          }}
        />
      </svg>
      {h && hover !== null && (
        <div className="trend__tip" style={{ left: Math.min(Math.max(x(hover) - 80, 0), w - 170), top: 0 }} role="status">
          <span className="trend__tip-date">{fmtDay(h.date)}</span>
          <span>
            <i className="trend__key" /> <strong>{h.ctr.toFixed(1)}%</strong> personalised
          </span>
          <span>
            <i className="trend__key trend__key--holdout" /> <strong>{h.holdoutCtr.toFixed(1)}%</strong> holdout
          </span>
        </div>
      )}
    </div>
  )
}
