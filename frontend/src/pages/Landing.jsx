import { Link } from 'react-router-dom'
import { BarChart3, BookOpen, Flag, MousePointerClick, ScanSearch, ShieldCheck, Sparkles, Trophy } from 'lucide-react'
import { Logo } from '../components/ui'

const FEATURES = [
  [MousePointerClick, 'Realistic inbox simulation', 'Fourteen hand-crafted emails - credential lures, invoice fraud, CEO fraud, malware attachments, vishing - mixed with legitimate mail so you learn to tell them apart.'],
  [Flag, 'Clue-by-clue debriefs', 'After every decision the exact red flags (and green flags) are highlighted inside the email with a plain-language explanation.'],
  [ShieldCheck, 'Safe fake landing pages', 'Click a bad link and you land on a training page that shows what would have happened. Nothing you type ever leaves your browser.'],
  [ScanSearch, 'Link & sender checker', 'Paste any URL or sender address to see its anatomy and the risk indicators behind it.'],
  [Trophy, 'Points, levels & badges', 'Difficulty-weighted scoring, a personal risk score, eight badges and a leaderboard keep the training engaging.'],
  [BarChart3, 'Admin analytics', 'Click, report and data-submission rates per email, category and department, plus scenario authoring and CSV export.'],
]

export default function Landing() {
  return (
    <>
      <section className="hero">
        <div className="hero-nav">
          <div className="logo" style={{ padding: 0 }}><Logo />Hookwise</div>
          <div className="row">
            <Link className="btn btn-ghost" style={{ color: '#fff' }} to="/login">Log in</Link>
            <Link className="btn btn-accent" to="/register">Start training</Link>
          </div>
        </div>
        <div className="hero-in">
          <div>
            <div className="kicker"><Sparkles size={14} color="#ffb020" /> Learn by doing, safely</div>
            <h1>Spot the <em>hook</em><br />before you bite.</h1>
            <p className="lead">Hookwise drops you into a realistic inbox full of phishing attempts and genuine emails. Make the call, see every clue you missed, and build instincts that hold up on a busy Monday morning.</p>
            <div className="row wrap">
              <Link className="btn btn-accent btn-lg" to="/register">Create free account</Link>
              <Link className="btn btn-lg" style={{ background: 'transparent', color: '#fff', borderColor: '#33415f' }} to="/login">I have an account</Link>
            </div>
          </div>
          <div className="hero-card" aria-hidden="true">
            <div className="hc-top"><i /><i /><i /></div>
            <div style={{ padding: '18px 22px' }}>
              <div className="small muted">From</div>
              <div style={{ fontWeight: 600 }}>IT Helpdesk <span className="mono muted">&lt;it-support@<mark style={{ background: '#fde8e8', color: '#a3171d', borderRadius: 4, padding: '0 3px' }}>brightwave-helpdesk.net</mark>&gt;</span></div>
              <h3 style={{ fontFamily: 'var(--font)', fontSize: 17, margin: '12px 0' }}>ACTION REQUIRED: Your mailbox will be deactivated</h3>
              <p style={{ fontSize: 14, margin: '0 0 14px' }}><span style={{ boxShadow: '0 0 0 2px rgba(224,53,59,.55)', borderRadius: 4 }}>Dear User,</span> your account will be <b style={{ boxShadow: '0 0 0 2px rgba(224,53,59,.55)', borderRadius: 4 }}>deactivated within 24 hours</b> unless you verify…</p>
              <span style={{ background: '#0f62fe', color: '#fff', padding: '9px 16px', borderRadius: 6, fontWeight: 600, fontSize: 14, display: 'inline-block' }}>Verify My Account</span>
            </div>
            <div className="row" style={{ background: '#e3f6ee', padding: '12px 22px', fontSize: 13.5, color: '#08714e', fontWeight: 600 }}>
              <ShieldCheck size={17} /> Correctly reported · +100 points · 5 red flags found
            </div>
          </div>
        </div>
      </section>
      <section className="features">
        <h2 style={{ fontSize: 30, marginBottom: 6 }}>Everything a security awareness programme needs</h2>
        <p className="muted" style={{ marginBottom: 28, maxWidth: 640 }}>Built as a full-stack app: React front end, FastAPI REST back end with JWT auth, SQLite via SQLAlchemy, and interactive API docs.</p>
        <div className="grid g3">
          {FEATURES.map(([I, t, d]) => (
            <div className="card feature" key={t}>
              <div className="icon-pill"><I size={20} /></div>
              <h3>{t}</h3>
              <p className="muted" style={{ margin: 0 }}>{d}</p>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 32 }}><BookOpen size={13} style={{ verticalAlign: -2 }} /> All companies, people and domains in the simulation are fictional.</p>
      </section>
    </>
  )
}
