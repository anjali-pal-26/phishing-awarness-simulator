import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Download, Lock, ShieldAlert, XCircle } from 'lucide-react'
import { get, post } from '../api'
import { Spinner } from '../components/ui'

/**
 * Simulated phishing landing page.
 * IMPORTANT: inputs have no `name` and values are NEVER sent anywhere.
 * On submit we only report WHICH fields were non-empty, then wipe the form.
 */
export default function SimLanding() {
  const { id } = useParams()
  const nav = useNavigate()
  const formRef = useRef(null)
  const [cfg, setCfg] = useState(null)
  const [err, setErr] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => { get(`/sim/${id}`).then(setCfg).catch(e => setErr(e.message)) }, [id])

  const submit = async e => {
    e.preventDefault()
    const filled = [...formRef.current.querySelectorAll('[data-field]')]
      .filter(el => el.value.trim().length > 0).map(el => el.dataset.field)
    formRef.current.reset() // discard everything typed, immediately
    try { setResult(await post(`/sim/${id}/submit`, { fields_filled: filled })) } catch (ex) { setErr(ex.message) }
  }

  if (err) return <div className="sim"><div className="browser"><div className="card"><XCircle /> {err} <button className="btn" onClick={() => nav('/app/inbox')}>Back</button></div></div></div>
  if (!cfg) return <Spinner />

  const url = cfg.url || 'https://unknown-site.example/'
  const httpsOk = url.startsWith('https://')
  const c = cfg.color

  return (
    <div className="sim">
      <div className="sim-ribbon">Hookwise training environment - this page is a simulation and nothing you type is sent or stored.</div>
      <div className="browser">
        <div className="row between" style={{ marginBottom: 12 }}>
          <button className="btn btn-sm" onClick={() => nav(`/app/inbox/${id}`)}><ArrowLeft size={15} />Leave this page</button>
          <span className="small muted">Spot the problem in the address bar?</span>
        </div>
        <div className="browser-frame">
          <div className="browser-bar">
            <div className="dots3"><i /><i /><i /></div>
            <div className="addressbar" title={url}>
              {httpsOk ? <Lock size={13} /> : <AlertTriangle size={13} color="#d98a00" />}{url}
            </div>
          </div>
          <div className="sim-page">
            <form ref={formRef} className="sim-box" onSubmit={submit} autoComplete="off">
              <div className="sim-brand" style={{ color: c }}>{cfg.brand}</div>
              {cfg.landing_type === 'credential' && <>
                <p className="muted small" style={{ marginTop: 0 }}>Sign in to continue to your account</p>
                <input className="input" data-field="email" placeholder="Email address" autoComplete="off" />
                <input className="input" data-field="password" type="password" placeholder="Password" autoComplete="new-password" />
                <button className="sim-btn" style={{ background: c }}>Sign in</button>
                <p className="small muted" style={{ textAlign: 'center', marginBottom: 0 }}>Forgot password?</p>
              </>}
              {cfg.landing_type === 'payment' && <>
                <p className="muted small" style={{ marginTop: 0 }}>Secure payment · Amount due <b>₹{cfg.brand.includes('Perks') ? '19.00' : '49.00'}</b></p>
                <input className="input" data-field="name" placeholder="Name on card" autoComplete="off" />
                <input className="input" data-field="card" placeholder="Card number" inputMode="numeric" autoComplete="off" />
                <div className="row"><input className="input" data-field="expiry" placeholder="MM / YY" autoComplete="off" /><input className="input" data-field="cvv" placeholder="CVV" autoComplete="off" /></div>
                <button className="sim-btn" style={{ background: c }}>Pay now</button>
              </>}
              {cfg.landing_type === 'download' && <>
                <p className="muted">Your document is ready.</p>
                <button className="sim-btn" style={{ background: c }}><Download size={15} /> Download file</button>
              </>}
            </form>
          </div>
        </div>
      </div>

      {result && (
        <div className="overlay">
          <div className="modal" style={{ maxWidth: 620 }}>
            <div style={{ background: 'var(--bad)', color: '#fff', padding: '22px 24px' }} className="row">
              <ShieldAlert size={30} />
              <div>
                <h2 style={{ fontSize: 22 }}>{result.already_answered ? 'This was a phishing page' : 'You just got phished'}</h2>
                <div style={{ opacity: .9 }}>{result.already_answered ? 'You had already answered this email, so your score is unchanged.' : 'In a real attack, what you entered would now belong to the attacker.'}</div>
              </div>
            </div>
            <div className="modal-body">
              {!result.already_answered && result.fields_filled?.length > 0 && (
                <p>You filled in: <b>{result.fields_filled.join(', ')}</b>. Don't worry - those values never left your browser.</p>
              )}
              <p className="small muted">Look at the address bar: <span className="mono">{url}</span> is not the real {cfg.brand} site.</p>
              <h4 style={{ margin: '14px 0 8px' }}>What you could have spotted</h4>
              <ul className="flag-list">
                {result.red_flags.slice(0, 4).map((f, i) => (
                  <li key={f.id} style={{ cursor: 'default' }}><span className="nbadge red">{i + 1}</span><div><b>{f.title}</b><div className="small muted">{f.detail}</div></div></li>
                ))}
              </ul>
              <div className="card" style={{ marginTop: 14, padding: 14, boxShadow: 'none', background: 'var(--surface-2)' }}>
                <b>If this happens for real:</b> change the password immediately from the official site, revoke sessions, contact your bank if card details were entered, and report it to your security team.
              </div>
              <div className="row between" style={{ marginTop: 18 }}>
                <span className="chip chip-bad">{result.attempt.points} points</span>
                <button className="btn btn-primary" onClick={() => nav(`/app/inbox/${id}`)}>See the full debrief</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
