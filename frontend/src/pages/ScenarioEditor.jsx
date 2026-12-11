import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react'
import { get, post, put } from '../api'
import { PageHeader } from '../components/Layout'
import { Spinner, useToast } from '../components/ui'

const BLANK = {
  title: '', category: 'Credential Harvesting', difficulty: 1, is_phishing: true,
  sender_name: '', sender_email: '', reply_to: '', subject: '', preview: '', received_at: '9:00 AM',
  body_html: '<p>Dear User,</p>\n<p><span data-flag="urgency">Your account will be locked today.</span></p>\n<p><a class="cta" style="background:#2563eb" href="https://example-login.co/verify" data-flag="link">Verify now</a></p>',
  attachments: [], red_flags: [{ id: 'urgency', title: 'Urgency', detail: '', kind: 'red', target: 'body' }],
  explanation: '', landing_type: 'credential', landing_brand: '', landing_color: '#2563eb', active: true,
}
const CATEGORIES = ['Credential Harvesting', 'Delivery Scam', 'CEO Fraud / BEC', 'Invoice Fraud', 'Malware Attachment',
  'Prize / Reward Scam', 'Tech Support / Vishing', 'IT Notice', 'HR', 'Finance', 'Security Alert', 'Collaboration']

export default function ScenarioEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const [f, setF] = useState(id ? null : BLANK)
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => { if (id) get(`/admin/scenarios/${id}`).then(s => setF({ ...s, reply_to: s.reply_to || '', landing_brand: s.landing_brand || '' })).catch(e => setErr(e.message)) }, [id])
  const preview = useMemo(() => f ? DOMPurify.sanitize(f.body_html) : '', [f])
  if (!f) return err ? <div className="page err">{err}</div> : <Spinner />

  const set = (k, v) => setF(x => ({ ...x, [k]: v }))
  const inp = k => ({ value: f[k] ?? '', onChange: e => set(k, e.target.value) })
  const setFlag = (i, k, v) => set('red_flags', f.red_flags.map((fl, j) => j === i ? { ...fl, [k]: v } : fl))
  const setAtt = (i, k, v) => set('attachments', f.attachments.map((a, j) => j === i ? { ...a, [k]: v } : a))
  const flagIds = [...f.body_html.matchAll(/data-flag="([^"]+)"/g)].map(m => m[1])

  const save = async e => {
    e.preventDefault(); setErr(''); setSaving(true)
    const body = { ...f, difficulty: Number(f.difficulty), reply_to: f.reply_to || null, landing_brand: f.landing_brand || null,
      landing_type: f.is_phishing ? f.landing_type : 'none' }
    delete body.id; delete body.created_at
    try {
      if (id) await put(`/admin/scenarios/${id}`, body); else await post('/admin/scenarios', body)
      toast('Scenario saved', 'good'); nav('/app/admin')
    } catch (ex) { setErr(ex.message) } finally { setSaving(false) }
  }

  return (
    <>
      <PageHeader title={id ? 'Edit scenario' : 'New scenario'} sub="Author a simulated email. Mark clue elements in the HTML with data-flag=&quot;id&quot;.">
        <button className="btn btn-sm" onClick={() => nav('/app/admin')}><ArrowLeft size={15} />Back</button>
      </PageHeader>
      <form className="page stack" onSubmit={save}>
        {err && <div className="err">{err}</div>}
        <div className="grid g2">
          <div className="card stack">
            <h3 style={{ fontSize: 16 }}>Basics</h3>
            <label className="field"><span>Internal title</span><input className="input" required {...inp('title')} /></label>
            <div className="grid g3">
              <label className="field"><span>Category</span><select className="select" {...inp('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
              <label className="field"><span>Difficulty</span><select className="select" {...inp('difficulty')}><option value={1}>Easy</option><option value={2}>Medium</option><option value={3}>Hard</option></select></label>
              <label className="field"><span>Type</span><select className="select" value={f.is_phishing ? 'p' : 'l'} onChange={e => set('is_phishing', e.target.value === 'p')}><option value="p">Phishing</option><option value="l">Legitimate</option></select></label>
            </div>
            <div className="grid g2">
              <label className="field"><span>Sender name</span><input className="input" required {...inp('sender_name')} /></label>
              <label className="field"><span>Sender email</span><input className="input mono" required {...inp('sender_email')} /></label>
              <label className="field"><span>Reply-To (optional)</span><input className="input mono" {...inp('reply_to')} /></label>
              <label className="field"><span>Received label</span><input className="input" {...inp('received_at')} /></label>
            </div>
            <label className="field"><span>Subject</span><input className="input" required {...inp('subject')} /></label>
            <label className="field"><span>Inbox preview text</span><input className="input" {...inp('preview')} /></label>
            <label className="row small"><input type="checkbox" checked={f.active} onChange={e => set('active', e.target.checked)} />Visible in learners' inbox</label>
          </div>
          <div className="card stack">
            <h3 style={{ fontSize: 16 }}>Body HTML</h3>
            <textarea className="textarea" style={{ minHeight: 200 }} {...inp('body_html')} />
            <div className="small muted">Clue ids found in body: {flagIds.length ? flagIds.map(x => <code key={x} className="chip" style={{ marginRight: 4 }}>{x}</code>) : 'none'}</div>
            <div className="preview-pane"><div className="mail-body" dangerouslySetInnerHTML={{ __html: preview }} /></div>
          </div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Clues (red &amp; green flags)</h3>
            <button type="button" className="btn btn-sm" onClick={() => set('red_flags', [...f.red_flags, { id: '', title: '', detail: '', kind: f.is_phishing ? 'red' : 'green', target: 'body' }])}><Plus size={14} />Add clue</button></div>
          <div className="flag-edit small muted" style={{ marginBottom: 4 }}><span>id</span><span>title / explanation</span><span>kind</span><span>target</span><span /></div>
          {f.red_flags.map((fl, i) => (
            <div className="flag-edit" key={i}>
              <input className="input mono" required placeholder="id" value={fl.id} onChange={e => setFlag(i, 'id', e.target.value)} />
              <div className="stack" style={{ gap: 4 }}>
                <input className="input" required placeholder="Title" value={fl.title} onChange={e => setFlag(i, 'title', e.target.value)} />
                <input className="input" style={{ marginTop: 6 }} placeholder="Explanation shown to learner" value={fl.detail} onChange={e => setFlag(i, 'detail', e.target.value)} />
              </div>
              <select className="select" value={fl.kind} onChange={e => setFlag(i, 'kind', e.target.value)}><option value="red">red</option><option value="green">green</option></select>
              <select className="select" value={fl.target} onChange={e => setFlag(i, 'target', e.target.value)}>
                {['body', 'sender', 'reply_to', 'subject', 'attachment'].map(t => <option key={t}>{t}</option>)}
              </select>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => set('red_flags', f.red_flags.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
            </div>
          ))}
          <label className="field" style={{ marginTop: 14 }}><span>Debrief explanation</span><textarea className="textarea" style={{ fontFamily: 'var(--font)', fontSize: 14, minHeight: 80 }} {...inp('explanation')} /></label>
        </div>

        <div className="grid g2">
          <div className="card">
            <div className="card-title"><h3>Attachments</h3><button type="button" className="btn btn-sm" onClick={() => set('attachments', [...f.attachments, { name: '', size: '12 KB', malicious: f.is_phishing }])}><Plus size={14} />Add</button></div>
            {f.attachments.length === 0 && <div className="small muted">No attachments.</div>}
            {f.attachments.map((a, i) => (
              <div className="row" key={i} style={{ marginBottom: 8 }}>
                <input className="input mono grow" required placeholder="file.pdf" value={a.name} onChange={e => setAtt(i, 'name', e.target.value)} />
                <input className="input" style={{ width: 90 }} value={a.size} onChange={e => setAtt(i, 'size', e.target.value)} />
                <label className="row small"><input type="checkbox" checked={a.malicious} onChange={e => setAtt(i, 'malicious', e.target.checked)} />malicious</label>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => set('attachments', f.attachments.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-title"><h3>Simulated landing page</h3></div>
            {!f.is_phishing ? <div className="small muted">Legitimate emails don't have a landing page - clicking their links shows a "safe" notice.</div> : (
              <div className="grid g3">
                <label className="field"><span>Type</span><select className="select" {...inp('landing_type')}><option value="credential">Login form</option><option value="payment">Payment form</option><option value="download">Download</option><option value="none">None (warn only)</option></select></label>
                <label className="field"><span>Brand name</span><input className="input" {...inp('landing_brand')} /></label>
                <label className="field"><span>Brand colour</span><input className="input" type="color" style={{ height: 42, padding: 4 }} {...inp('landing_color')} /></label>
              </div>
            )}
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn btn-primary btn-lg" disabled={saving}><Save size={16} />{saving ? 'Saving…' : 'Save scenario'}</button>
        </div>
      </form>
    </>
  )
}
