import { useState } from 'react'
import { AlertTriangle, CheckCircle2, LifeBuoy, PhoneCall, ShieldCheck, XCircle } from 'lucide-react'
import { PageHeader } from '../components/Layout'

const RED_FLAGS = [
  ['Mismatched or look-alike sender', 'Check the actual address, not the display name. brightwave-tech.com, brlghtwave.tech and brightwave-hr.com all imitate brightwave.tech.'],
  ['Urgency, threats or deadlines', '"Within 24 hours", "account will be locked", "salary delayed" - pressure is designed to stop you thinking.'],
  ['Links that go somewhere else', 'Hover (or long-press on mobile) before clicking. The text says one thing; the real destination may be another.'],
  ['Requests for credentials, codes or payment', 'Legitimate services never ask you to "verify" your password or approve an MFA prompt you didn\'t start.'],
  ['Unexpected attachments', 'Be wary of .html, .zip, .iso, macro-enabled Office files and double extensions like invoice.pdf.exe.'],
  ['Secrecy and bypassing process', '"Keep this between us", "I can\'t take calls", "use the new bank account" - classic CEO/invoice fraud.'],
  ['Generic greetings', '"Dear User", "Dear Customer", "Valued Employee" - real systems usually know your name.'],
  ['Too good to be true', 'Prizes you never entered for, refunds you didn\'t expect, gift cards for "client appreciation".'],
]

const URL_SEGS = [
  ['https://', 'seg-scheme', 'Scheme - https means encrypted, NOT trustworthy.'],
  ['docuvault.com.', 'seg-sub', 'Sub-domain - attackers can put ANY words here, including a real brand name.'],
  ['secure-share.io', 'seg-domain', 'Registered domain - the part that matters. Read it right-to-left from the first single "/".'],
  ['/auth/login', 'seg-path', 'Path - just a page on that domain.'],
  ['?file=q4-salary', 'seg-query', 'Query - extra parameters.'],
]

const QUIZ = [
  { q: 'Which part of https://login.brightwave.tech.verify-id.com/account is the real domain?',
    opts: ['brightwave.tech', 'login.brightwave.tech', 'verify-id.com', 'account'], a: 2,
    why: 'Read from the right up to the first single slash: the registered domain is verify-id.com. Everything before it is a sub-domain the attacker controls.' },
  { q: 'Your phone shows an MFA approval request you didn\'t start. What should you do?',
    opts: ['Approve it so it stops', 'Deny it and report it to security', 'Ignore it', 'Approve it, then change your password'], a: 1,
    why: 'An unexpected prompt means someone else has your password. Deny, report, and change your password.' },
  { q: 'A vendor emails new bank details for an overdue invoice. Best next step?',
    opts: ['Pay quickly to avoid late fees', 'Reply to the email to confirm', 'Call the vendor using the number already on file', 'Forward to a colleague to pay'], a: 2,
    why: 'Verify using a channel you already trust. Replying goes straight back to the attacker.' },
  { q: 'Which attachment name is the most suspicious?',
    opts: ['Q3_report.xlsx', 'Meeting_notes.docx', 'Invoice_2291.pdf.html', 'Team_photo.jpg'], a: 2,
    why: 'Double extension: it\'s really an HTML file posing as a PDF - often a fake login page.' },
  { q: 'An email has a padlock site link and your company logo. Does that make it safe?',
    opts: ['Yes, the padlock guarantees it', 'Yes, logos can\'t be faked', 'No - both are trivial for attackers to add', 'Only on desktop'], a: 2,
    why: 'Anyone can get a free certificate and copy a logo. Check the sender domain, the link destination and the request itself.' },
]

function Quiz() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState(null)
  const [score, setScore] = useState(0)
  const done = i >= QUIZ.length
  if (done) return (
    <div className="empty">
      <h3 style={{ marginBottom: 6 }}>You scored {score}/{QUIZ.length}</h3>
      <p className="muted">{score === QUIZ.length ? 'Perfect - now put it into practice in the inbox.' : 'Review the red flags above and try again.'}</p>
      <button className="btn btn-primary" onClick={() => { setI(0); setPick(null); setScore(0) }}>Retake quiz</button>
    </div>
  )
  const item = QUIZ[i]
  return (
    <div>
      <div className="small muted">Question {i + 1} of {QUIZ.length}</div>
      <h3 style={{ fontSize: 16, margin: '6px 0 4px', fontFamily: 'var(--font)' }}>{item.q}</h3>
      {item.opts.map((o, k) => (
        <button key={k} disabled={pick !== null}
          className={`quiz-opt ${pick !== null && k === item.a ? 'right' : ''} ${pick === k && k !== item.a ? 'wrong' : ''}`}
          onClick={() => { setPick(k); if (k === item.a) setScore(s => s + 1) }}>
          {o}
        </button>
      ))}
      {pick !== null && (
        <div className="row between wrap" style={{ marginTop: 14 }}>
          <span className="small grow">{pick === item.a ? <CheckCircle2 size={15} color="var(--good)" style={{ verticalAlign: -3 }} /> : <XCircle size={15} color="var(--bad)" style={{ verticalAlign: -3 }} />} {item.why}</span>
          <button className="btn btn-primary btn-sm" onClick={() => { setI(i + 1); setPick(null) }}>{i + 1 < QUIZ.length ? 'Next' : 'Finish'}</button>
        </div>
      )}
    </div>
  )
}

export default function Learn() {
  const [seg, setSeg] = useState(2)
  return (
    <>
      <PageHeader title="Learn" sub="The patterns behind almost every phishing email - and what to do when one gets through." />
      <div className="page stack">
        <div className="card">
          <div className="card-title"><h3>8 red flags to check every time</h3></div>
          <div className="grid g2">
            {RED_FLAGS.map(([t, d], i) => (
              <div className="lesson-card" key={t}>
                <div className="num">{String(i + 1).padStart(2, '0')}</div>
                <div><b>{t}</b><div className="small muted">{d}</div></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Anatomy of a malicious URL</h3><span className="small muted">hover each part</span></div>
          <div className="url-anatomy">
            {URL_SEGS.map(([t, c], k) => <span key={k} className={c} onMouseEnter={() => setSeg(k)} onClick={() => setSeg(k)}>{t}</span>)}
          </div>
          <p style={{ marginBottom: 0 }}><b>{URL_SEGS[seg][0]}</b> - {URL_SEGS[seg][2]}</p>
          <div className="legend">
            {[['seg-scheme', 'Scheme'], ['seg-sub', 'Sub-domain'], ['seg-domain', 'Real domain'], ['seg-path', 'Path'], ['seg-query', 'Query']].map(([c, l]) => <span key={l}><i className={c} />{l}</span>)}
          </div>
        </div>

        <div className="grid g2">
          <div className="card">
            <div className="card-title"><h3>Clicked something? Do this now</h3></div>
            {[
              [AlertTriangle, 'Stop', 'Don\'t enter anything else. Close the page.'],
              [PhoneCall, 'Report immediately', 'Tell your security team or IT service desk. Speed matters more than embarrassment.'],
              [ShieldCheck, 'Reset & revoke', 'Change the password from the official site and sign out other sessions. Call your bank if card details were entered.'],
              [LifeBuoy, 'Watch for follow-ups', 'Attackers often send a second, more convincing email. Stay alert for a few days.'],
            ].map(([I, t, d]) => (
              <div className="row" key={t} style={{ alignItems: 'flex-start', padding: '9px 0' }}>
                <span className="icon-pill"><I size={15} /></span>
                <div><b>{t}</b><div className="small muted">{d}</div></div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-title"><h3>Quick knowledge check</h3></div>
            <Quiz />
          </div>
        </div>
      </div>
    </>
  )
}
