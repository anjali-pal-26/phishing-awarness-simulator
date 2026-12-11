import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { AlertOctagon, ArrowLeft, CheckCircle2, Eye, EyeOff, FileWarning, Flag, Paperclip, ShieldCheck, XCircle } from 'lucide-react'
import { get, post } from '../api'
import { Difficulty, Modal, Spinner, initials, useToast } from './ui'

export default function EmailView({ id, onAnswered, onBack }) {
  const nav = useNavigate()
  const toast = useToast()
  const [mail, setMail] = useState(null)
  const [err, setErr] = useState('')
  const [hoverUrl, setHoverUrl] = useState('')
  const [modal, setModal] = useState(null)
  const [busy, setBusy] = useState(false)
  const [showClues, setShowClues] = useState(true)
  const bodyRef = useRef(null)
  const started = useRef(Date.now())

  useEffect(() => {
    let live = true
    setMail(null); setErr(''); setHoverUrl(''); setShowClues(true)
    started.current = Date.now()
    get(`/inbox/${id}`).then(m => {
      if (!live) return
      setMail(m)
      if (!m.answered) post(`/inbox/${id}/events`, { type: 'open' }).catch(() => {})
    }).catch(e => live && setErr(e.message))
    return () => { live = false }
  }, [id])

  const html = useMemo(() => mail ? DOMPurify.sanitize(mail.body_html, { ADD_ATTR: ['target'] }) : '', [mail])
  const flags = mail?.red_flags || []
  const flagNo = useMemo(() => Object.fromEntries(flags.map((f, i) => [f.id, i + 1])), [flags])
  const flagFor = target => flags.find(f => f.target === target)

  // Highlight clues inside the email body once the answer is revealed.
  useEffect(() => {
    const root = bodyRef.current
    if (!root) return
    root.querySelectorAll('[data-flag]').forEach(el => {
      el.classList.remove('flag-red', 'flag-green'); el.removeAttribute('data-n')
      const f = flags.find(x => x.id === el.dataset.flag)
      if (mail?.answered && showClues && f) {
        el.classList.add(f.kind === 'green' ? 'flag-green' : 'flag-red')
        el.setAttribute('data-n', flagNo[f.id])
      }
    })
  }, [mail, showClues, html, flags, flagNo])

  const focusFlag = f => {
    const el = f.target === 'body' ? bodyRef.current?.querySelector(`[data-flag="${f.id}"]`) : document.getElementById(`hdr-${f.target}`)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse')
  }

  const onBodyOver = e => {
    const a = e.target.closest('a')
    setHoverUrl(a ? a.getAttribute('href') || '' : '')
  }

  const onBodyClick = async e => {
    const a = e.target.closest('a')
    if (!a) return
    e.preventDefault()
    const url = a.getAttribute('href') || ''
    try {
      const r = await post(`/inbox/${id}/events`, { type: 'link_click', meta: { url } })
      if (r.action === 'landing') nav(`/sim/${id}`)
      else if (r.action === 'warn') setModal({ tone: 'bad', title: 'You clicked a phishing link', text: r.message })
      else toast(r.message, 'good')
    } catch (ex) { toast(ex.message, 'bad') }
  }

  const openAttachment = async att => {
    try {
      const r = await post(`/inbox/${id}/events`, { type: 'attachment_open', meta: { name: att.name } })
      if (r.action === 'malware') {
        setModal({ tone: 'bad', title: `“${att.name}” was malicious`, text: r.message + (r.answered ? '' : ' This has been recorded and will cost points when you submit your verdict.') })
      } else toast(r.message, 'info')
    } catch (ex) { toast(ex.message, 'bad') }
  }

  const decide = async decision => {
    setBusy(true)
    try {
      const r = await post(`/inbox/${id}/attempt`, { decision, time_ms: Date.now() - started.current })
      setMail(m => ({ ...m, ...r, answered: true }))
      toast(r.attempt.correct ? `Correct! ${r.attempt.points > 0 ? '+' : ''}${r.attempt.points} points` : `Not quite - ${r.attempt.points} points. Review the clues below.`, r.attempt.correct ? 'good' : 'bad')
      onAnswered?.()
    } catch (ex) { toast(ex.message, 'bad') } finally { setBusy(false) }
  }

  if (err) return <div className="reader-empty"><XCircle /><p>{err}</p></div>
  if (!mail) return <Spinner />

  const hdrClass = target => {
    const f = flagFor(target)
    return mail.answered && showClues && f ? `hdr-flag ${f.kind === 'green' ? 'flag-green' : 'flag-red'}` : ''
  }
  const hdrBadge = target => {
    const f = flagFor(target)
    return mail.answered && showClues && f ? <span className={`nbadge ${f.kind === 'green' ? 'green' : 'red'}`}>{flagNo[f.id]}</span> : null
  }
  const a = mail.attempt

  return (
    <>
      <div className="mail-head">
        <div className="row between wrap" style={{ marginBottom: 10 }}>
          {onBack && <button className="btn btn-sm btn-ghost" onClick={onBack}><ArrowLeft size={15} />Inbox</button>}
          <Difficulty level={mail.difficulty} />
          {mail.answered && <span className={`chip ${mail.is_phishing ? 'chip-bad' : 'chip-good'}`}>{mail.is_phishing ? <AlertOctagon size={13} /> : <ShieldCheck size={13} />}{mail.is_phishing ? 'Phishing' : 'Legitimate'} · {mail.category}</span>}
        </div>
        <h2 id="hdr-subject"><span className={hdrClass('subject')}>{mail.subject}</span>{hdrBadge('subject')}</h2>
        <div className="hdr-row">
          <div className="avatar" style={{ background: '#e9efff', color: '#1e43c4' }}>{initials(mail.sender_name)}</div>
          <div className="hdr-lines grow">
            <div id="hdr-sender"><b>{mail.sender_name}</b> <span className={`addr ${hdrClass('sender')}`}>&lt;{mail.sender_email}&gt;</span>{hdrBadge('sender')}</div>
            {mail.reply_to && <div id="hdr-reply_to" className="muted">Reply-To: <span className={`addr ${hdrClass('reply_to')}`}>{mail.reply_to}</span>{hdrBadge('reply_to')}</div>}
            <div className="muted">To: me</div>
          </div>
          <div className="small muted" style={{ whiteSpace: 'nowrap' }}>{mail.received_at}</div>
        </div>
      </div>

      {mail.attachments.length > 0 && (
        <div className="mail-attach" id="hdr-attachment">
          {mail.attachments.map(att => (
            <button key={att.name} className={`attach ${hdrClass('attachment')}`} onClick={() => openAttachment(att)} title="Open attachment">
              <Paperclip size={15} /><span className="mono">{att.name}</span><span className="muted small">{att.size}</span>
            </button>
          ))}
          {hdrBadge('attachment')}
        </div>
      )}

      <div ref={bodyRef} className={`mail-body ${mail.answered ? 'reveal' : ''}`} onMouseOver={onBodyOver}
        onMouseLeave={() => setHoverUrl('')} onClick={onBodyClick} dangerouslySetInnerHTML={{ __html: html }} />

      {!mail.answered && (
        <div className="decide">
          <span className="muted small grow">Is this email safe? Hover links to inspect them - the real destination shows in the status bar.</span>
          <button className="btn btn-good" disabled={busy} onClick={() => decide('safe')}><ShieldCheck size={17} />Looks legitimate</button>
          <button className="btn btn-danger" disabled={busy} onClick={() => decide('report')}><Flag size={17} />Report phishing</button>
        </div>
      )}

      {mail.answered && a && (
        <div className="result">
          <div className={`result-head ${a.correct ? 'ok' : 'no'}`}>
            <div className="big">{a.correct ? <CheckCircle2 size={24} /> : <XCircle size={24} />}</div>
            <div className="grow">
              <h3 style={{ fontSize: 18 }}>{a.correct ? 'Good call!' : a.decision === 'compromised' ? 'You were phished' : 'Not quite'}</h3>
              <div className="small">
                You {a.decision === 'report' ? 'reported this email' : a.decision === 'safe' ? 'marked this email as safe' : 'entered details on the phishing page'} - it was <b>{mail.is_phishing ? 'a phishing attempt' : 'legitimate'}</b>.
              </div>
            </div>
            <div style={{ fontFamily: 'var(--display)', fontSize: 26, fontWeight: 700 }}>{a.points > 0 ? '+' : ''}{a.points}</div>
          </div>
          <div className="result-body">
            <ul className="breakdown">
              {a.breakdown.map((b, i) => <li key={i}><span>{b.label}</span><b className={b.points >= 0 ? 'pos' : 'neg'}>{b.points > 0 ? '+' : ''}{b.points}</b></li>)}
              {a.time_ms > 0 && <li><span className="muted">Time to decide</span><span className="muted">{(a.time_ms / 1000).toFixed(1)}s</span></li>}
            </ul>
            <p style={{ marginTop: 0 }}>{mail.explanation}</p>
            <div className="row between" style={{ margin: '18px 0 10px' }}>
              <h4 style={{ fontSize: 15 }}>{mail.is_phishing ? 'Red flags in this email' : 'Why this email is trustworthy'}</h4>
              <button className="btn btn-sm" onClick={() => setShowClues(s => !s)}>{showClues ? <><EyeOff size={14} />Hide highlights</> : <><Eye size={14} />Show highlights</>}</button>
            </div>
            <ul className="flag-list">
              {flags.map(f => (
                <li key={f.id} onClick={() => focusFlag(f)} title="Show in email">
                  <span className={`nbadge ${f.kind === 'green' ? 'green' : 'red'}`}>{flagNo[f.id]}</span>
                  <div><b>{f.title}</b><div className="small muted">{f.detail}</div></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="statusbar" aria-live="polite">
        <span className="lbl">LINK ▸</span>
        <span className="url">{hoverUrl || 'Hover over any link to reveal where it really goes'}</span>
      </div>

      {modal && (
        <Modal onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="row" style={{ marginBottom: 10 }}>
              <span className="icon-pill" style={{ background: 'var(--bad-soft)', color: 'var(--bad)', width: 38, height: 38 }}><FileWarning size={20} /></span>
              <h3 style={{ fontSize: 19 }}>{modal.title}</h3>
            </div>
            <p className="muted">{modal.text}</p>
            <p className="small">Tip: In real life, disconnect from the network and report it to your security team straight away - fast reporting limits the damage.</p>
            <div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn btn-primary" onClick={() => setModal(null)}>Got it</button></div>
          </div>
        </Modal>
      )}
    </>
  )
}
