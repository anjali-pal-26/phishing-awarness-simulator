import { useRef, useState } from 'react'

/** Horizontal bar list - one series, value labels on the right, tooltip on hover. */
export function BarList({ rows, max = 100, format = v => `${v}%`, tip }) {
  if (!rows.length) return <div className="empty small">No data yet</div>
  return (
    <div className="barlist">
      {rows.map(r => (
        <div className="bl-row" key={r.label} title={tip ? tip(r) : `${r.label}: ${format(r.value)}`}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
          <div className="bl-track"><div className="bl-fill" style={{ width: `${Math.max(1, (100 * r.value) / max)}%` }} /></div>
          <span className="bl-val">{format(r.value)}</span>
        </div>
      ))}
    </div>
  )
}

/** Single-series area/line chart with a crosshair tooltip. points: [{x:label, y:number, note?}] */
export function AreaChart({ points, height = 180, yLabel = '' }) {
  const ref = useRef(null)
  const [hover, setHover] = useState(null)
  if (points.length < 2) return <div className="empty small">Answer a couple of emails to see your trend.</div>

  const W = 600, H = height, P = { l: 40, r: 12, t: 12, b: 24 }
  const ys = points.map(p => p.y)
  const lo = Math.min(0, ...ys), hi = Math.max(10, ...ys)
  const x = i => P.l + (i * (W - P.l - P.r)) / (points.length - 1)
  const y = v => P.t + ((hi - v) * (H - P.t - P.b)) / (hi - lo || 1)
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.y)}`).join('')
  const area = `${line}L${x(points.length - 1)},${y(lo)}L${x(0)},${y(lo)}Z`
  const ticks = [lo, Math.round((lo + hi) / 2), hi]

  const onMove = e => {
    const rect = ref.current.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (points.length - 1))
    setHover(Math.max(0, Math.min(points.length - 1, i)))
  }
  const hp = hover != null ? points[hover] : null

  return (
    <div style={{ position: 'relative' }}>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}
        onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={`${yLabel} trend`}>
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--series-1)" stopOpacity=".22" />
            <stop offset="1" stopColor="var(--series-1)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map(t => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#ece9e1" />
            <text x={P.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8a8f9c">{t}</text>
          </g>
        ))}
        <path d={area} fill="url(#ag)" />
        <path d={line} fill="none" stroke="var(--series-1)" strokeWidth="2" strokeLinejoin="round" />
        <text x={P.l} y={H - 6} fontSize="11" fill="#8a8f9c">Email #1</text>
        <text x={W - P.r} y={H - 6} fontSize="11" fill="#8a8f9c" textAnchor="end">#{points.length}</text>
        {hp && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="#8a8f9c" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(hp.y)} r="5" fill="var(--series-1)" stroke="#fff" strokeWidth="2" />
          </g>
        )}
      </svg>
      {hp && (
        <div className="chart-tip" style={{ left: `${(100 * x(hover)) / W}%`, top: `${(100 * y(hp.y)) / H}%` }}>
          <b>{hp.y}</b> {yLabel}{hp.note ? <> · {hp.note}</> : null}
        </div>
      )}
    </div>
  )
}

/** Vertical column chart (single series) with hover tooltip. */
export function Columns({ data, height = 160, label = v => v }) {
  const [hover, setHover] = useState(null)
  const max = Math.max(1, ...data.map(d => d.value))
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height, borderBottom: '1px solid var(--line)' }}>
        {data.map((d, i) => (
          <div key={d.key} style={{ flex: 1, height: '100%', display: 'flex', alignItems: 'flex-end', position: 'relative' }}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <div style={{ width: '100%', height: `${(100 * d.value) / max}%`, minHeight: d.value ? 3 : 0,
              background: 'var(--series-1)', borderRadius: '4px 4px 0 0', opacity: hover == null || hover === i ? 1 : .55 }} />
            {hover === i && <div className="chart-tip" style={{ left: '50%', top: 0 }}>{d.tip}</div>}
          </div>
        ))}
      </div>
      <div className="row between small muted" style={{ marginTop: 6 }}>
        <span>{label(data[0]?.key)}</span><span>{label(data[data.length - 1]?.key)}</span>
      </div>
    </div>
  )
}
