import { useState } from 'react'
import { AtSign, Link2, Search } from 'lucide-react'
import { post } from '../api'
import { PageHeader } from '../components/Layout'
import { StatusChip, useToast } from '../components/ui'

const URL_EXAMPLES = [
  'https://docuvault.com.secure-share.io/auth/login',
  'http://192.168.4.20/brightwave/verify.php',
  'https://paypa1.com/signin',
  'https://bit.ly/3xYz9Q',
  'https://wiki.brightwave.tech/eng/sprint-48',
]
const GAUGE = { good: 'var(--good)', warning: 'var(--warn)', critical: 'var(--bad)' }

function Verdict({ score, verdict }) {
  const color = GAUGE[verdict.level]
  return (
    <div className="row" style={{ gap: 18 }}>
      <div className="gauge" style={{ background: `conic-gradient(${color} ${score * 3.6}deg, #efede6 0)` }}>
        <div><div><b>{score}</b><span className="small muted">/100</span></div></div>
      </div>
      <div>
        <StatusChip level={verdict.level}>{verdict.label}</StatusChip>
        <p className="small muted" style={{ maxWidth: 320 }}>Heuristic risk score. A low score isn't a guarantee - always consider whether the message itself makes sense.</p>
      </div>
    </div>
  )
}

function Findings({ items }) {
  return items.map((f, i) => (
    <div className="finding" key={i}>
      <span className={`sev sev-${f.severity}`}>{f.severity}</span>
      <div><b>{f.title}</b><div className="small muted">{f.detail}</div></div>
    </div>
  ))
}

export default function Tools() {
  const toast = useToast()
  const [url, setUrl] = useState(URL_EXAMPLES[0])
  const [ur, setUr] = useState(null)
  const [snd, setSnd] = useState({ display_name: 'Brightwave Security', from_email: 'security@brlghtwave.tech', reply_to: '', trusted_domain: 'brightwave.tech' })
  const [sr, setSr] = useState(null)

  const checkUrl = async (u = url) => {
    try { setUr(await post('/tools/analyze-url', { url: u })) } catch (e) { toast(e.message, 'bad') }
  }
  const checkSender = async e => {
    e.preventDefault()
    try { setSr(await post('/tools/analyze-sender', { ...snd, reply_to: snd.reply_to || null })) } catch (ex) { toast(ex.message, 'bad') }
  }
  const p = ur?.parts

  return (
    <>
      <PageHeader title="Link & sender checker" sub="Paste anything suspicious to see how it's built and which warning signs it shows." />
      <div className="page stack">
        <div className="card">
          <div className="card-title"><h3><Link2 size={17} style={{ verticalAlign: -3 }} /> URL inspector</h3></div>
          <form className="row" onSubmit={e => { e.preventDefault(); checkUrl() }}>
            <input className="input mono grow" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://…" />
            <button className="btn btn-primary"><Search size={16} />Analyse</button>
          </form>
          <div className="row wrap" style={{ marginTop: 10, gap: 6 }}>
            <span className="small muted">Try:</span>
            {URL_EXAMPLES.map(u => <button key={u} className="filter-btn mono" onClick={() => { setUrl(u); checkUrl(u) }}>{u.replace(/^https?:\/\//, '').slice(0, 34)}</button>)}
          </div>
          {ur && (
            <div className="grid g2" style={{ marginTop: 22 }}>
              <div className="stack">
                <Verdict score={ur.score} verdict={ur.verdict} />
                {p && <>
                  <div className="url-anatomy" style={{ fontSize: 14 }}>
                    <span className="seg-scheme">{p.scheme}://</span>
                    {p.subdomain && <span className="seg-sub">{p.subdomain}.</span>}
                    <span className="seg-domain">{p.domain}</span>
                    {p.port && <span className="seg-scheme">:{p.port}</span>}
                    {p.path && <span className="seg-path">{p.path}</span>}
                    {p.query && <span className="seg-query">?{p.query}</span>}
                  </div>
                  <div className="small">You would actually be visiting <b className="mono">{p.domain}</b>.</div>
                </>}
              </div>
              <div><Findings items={ur.findings} /></div>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-title"><h3><AtSign size={17} style={{ verticalAlign: -3 }} /> Sender checker</h3></div>
          <form className="grid g4" onSubmit={checkSender} style={{ alignItems: 'end' }}>
            <label className="field"><span>Display name</span><input className="input" value={snd.display_name} onChange={e => setSnd({ ...snd, display_name: e.target.value })} /></label>
            <label className="field"><span>From address</span><input className="input mono" required value={snd.from_email} onChange={e => setSnd({ ...snd, from_email: e.target.value })} /></label>
            <label className="field"><span>Reply-To (optional)</span><input className="input mono" value={snd.reply_to} onChange={e => setSnd({ ...snd, reply_to: e.target.value })} /></label>
            <label className="field"><span>Your organisation's domain</span><input className="input mono" value={snd.trusted_domain} onChange={e => setSnd({ ...snd, trusted_domain: e.target.value })} /></label>
            <div><button className="btn btn-primary"><Search size={16} />Check sender</button></div>
          </form>
          {sr && <div className="grid g2" style={{ marginTop: 22 }}><Verdict score={sr.score} verdict={sr.verdict} /><div><Findings items={sr.findings} /></div></div>}
        </div>
      </div>
    </>
  )
}
