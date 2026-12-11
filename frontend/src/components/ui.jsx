import { createContext, useCallback, useContext, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'

export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#16213a" />
      <path d="M19 6v12a6 6 0 1 1-12 0v-2l3 3" fill="none" stroke="#ffb020" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19" cy="6" r="2.2" fill="#ffb020" />
    </svg>
  )
}

export const Spinner = () => <div className="spinner" role="status" aria-label="Loading" />

export function Difficulty({ level }) {
  const names = { 1: 'Easy', 2: 'Medium', 3: 'Hard' }
  return (
    <span className="row small muted" style={{ gap: 6 }} title={`Difficulty: ${names[level]}`}>
      <span className="dots">{[1, 2, 3].map(i => <i key={i} className={i <= level ? 'on' : ''} />)}</span>
      {names[level]}
    </span>
  )
}

export function Stat({ label, value, suffix, sub, icon: Icon }) {
  return (
    <div className="card stat">
      <div className="label">{Icon && <span className="icon-pill"><Icon size={15} /></span>}{label}</div>
      <div className="value">{value}{suffix && <small>{suffix}</small>}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  )
}

export function Meter({ value, max = 100, color }) {
  const w = Math.max(0, Math.min(100, (100 * value) / (max || 1)))
  return <div className="meter"><div style={{ width: `${w}%`, background: color }} /></div>
}

export function Modal({ children, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">{children}</div>
    </div>
  )
}

/** Status presentation: always icon + label, never colour alone. */
export function StatusChip({ level, children }) {
  const map = { good: ['chip-good', CheckCircle2], warning: ['chip-warn', AlertTriangle], critical: ['chip-bad', XCircle] }
  const [cls, Icon] = map[level] || ['', Info]
  return <span className={`chip ${cls}`}><Icon size={13} />{children}</span>
}

// ---- Toasts ----
const ToastCtx = createContext(() => {})
export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((message, tone = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setItems(t => [...t, { id, message, tone }])
    setTimeout(() => setItems(t => t.filter(x => x.id !== id)), 4800)
  }, [])
  const icons = { good: CheckCircle2, bad: XCircle, warn: AlertTriangle, info: Info }
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map(t => {
          const I = icons[t.tone] || Info
          return (
            <div key={t.id} className={`toast ${t.tone}`}>
              <I size={18} style={{ flex: 'none', marginTop: 1 }} />
              <span className="grow">{t.message}</span>
              <button className="btn-ghost" style={{ border: 0, background: 'none', color: '#8592ad', padding: 0 }}
                onClick={() => setItems(x => x.filter(y => y.id !== t.id))} aria-label="Dismiss"><X size={15} /></button>
            </div>
          )
        })}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

export const initials = (name = '?') => name.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase()
