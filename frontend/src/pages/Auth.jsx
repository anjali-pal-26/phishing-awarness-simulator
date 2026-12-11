import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { Logo } from '../components/ui'

function Side() {
  return (
    <div className="auth-side">
      <div className="logo" style={{ padding: 0 }}><Logo />Hookwise</div>
      <blockquote>“Most breaches still start with a single click. Practising in a safe place is how you make the next one fail.”</blockquote>
      <div style={{ color: '#8592ad', fontSize: 13 }}>Phishing awareness simulator · training environment</div>
    </div>
  )
}

export function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await login(email, password); nav('/app') } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }
  const fill = (e, p) => { setEmail(e); setPassword(p) }

  return (
    <div className="auth">
      <Side />
      <div className="auth-form">
        <form onSubmit={submit} className="stack">
          <div><h1 style={{ fontSize: 28 }}>Welcome back</h1><p className="muted" style={{ margin: '6px 0 0' }}>Log in to continue your training.</p></div>
          {err && <div className="err">{err}</div>}
          <label className="field"><span>Email</span><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
          <label className="field"><span>Password</span><input className="input" type="password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
          <div className="demo-box">
            <b>Demo accounts</b>
            <div className="row between" style={{ marginTop: 6 }}><span className="mono">learner@hookwise.local</span><button type="button" className="btn btn-sm" onClick={() => fill('learner@hookwise.local', 'Learner@123')}>Use</button></div>
            <div className="row between" style={{ marginTop: 6 }}><span className="mono">admin@hookwise.local</span><button type="button" className="btn btn-sm" onClick={() => fill('admin@hookwise.local', 'Admin@123')}>Use</button></div>
          </div>
          <p className="muted small">New here? <Link to="/register">Create an account</Link></p>
        </form>
      </div>
    </div>
  )
}

export function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', password: '', department: 'Engineering' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = k => e => setF({ ...f, [k]: e.target.value })

  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await register(f); nav('/app/inbox') } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }

  return (
    <div className="auth">
      <Side />
      <div className="auth-form">
        <form onSubmit={submit} className="stack">
          <div><h1 style={{ fontSize: 28 }}>Create your account</h1><p className="muted" style={{ margin: '6px 0 0' }}>It takes 20 seconds. Then your inbox is waiting.</p></div>
          {err && <div className="err">{err}</div>}
          <label className="field"><span>Full name</span><input className="input" required minLength={2} value={f.name} onChange={set('name')} /></label>
          <label className="field"><span>Work email</span><input className="input" type="email" required value={f.email} onChange={set('email')} /></label>
          <label className="field"><span>Department</span>
            <select className="select" value={f.department} onChange={set('department')}>
              {['Engineering', 'Finance', 'HR', 'Sales', 'Marketing', 'Operations', 'Support', 'Other'].map(d => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label className="field"><span>Password</span><input className="input" type="password" required minLength={8} value={f.password} onChange={set('password')} autoComplete="new-password" />
            <small className="muted">At least 8 characters with letters and numbers.</small></label>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
          <p className="muted small">Already registered? <Link to="/login">Log in</Link></p>
        </form>
      </div>
    </div>
  )
}
