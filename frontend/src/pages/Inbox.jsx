import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, Inbox as InboxIcon, Paperclip, RotateCcw, XCircle } from 'lucide-react'
import { get, post } from '../api'
import EmailView from '../components/EmailView'
import { PageHeader } from '../components/Layout'
import { Meter, Spinner, useToast } from '../components/ui'

const FILTERS = [['all', 'All'], ['todo', 'To review'], ['done', 'Answered']]

export default function Inbox() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const [items, setItems] = useState(null)
  const [filter, setFilter] = useState('all')

  const load = useCallback(() => get('/inbox').then(setItems).catch(e => toast(e.message, 'bad')), [toast])
  useEffect(() => { load() }, [load])

  const reset = async () => {
    if (!window.confirm('Reset all your answers and start the simulation again?')) return
    await post('/auth/me/reset')
    toast('Progress reset - your inbox is fresh again.', 'good')
    nav('/app/inbox'); load()
  }

  if (!items) return <Spinner />
  const done = items.filter(i => i.status === 'answered').length
  const shown = items.filter(i => filter === 'all' || (filter === 'done' ? i.status === 'answered' : i.status !== 'answered'))

  return (
    <>
      <PageHeader title="Simulated inbox" sub={`${done} of ${items.length} emails reviewed`}>
        <div style={{ width: 160 }}><Meter value={done} max={items.length} /></div>
        <button className="btn btn-sm" onClick={reset}><RotateCcw size={14} />Reset</button>
      </PageHeader>
      <div style={{ height: 16 }} />
      <div className={`inbox ${id ? 'has-sel' : ''}`}>
        <div className="inbox-list">
          <div className="inbox-tools">
            {FILTERS.map(([k, l]) => <button key={k} className={`filter-btn ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{l}</button>)}
          </div>
          {shown.length === 0 && <div className="empty small">Nothing here.</div>}
          {shown.map(m => (
            <button key={m.id} className={`mail-item ${String(m.id) === id ? 'sel' : ''} ${m.status === 'new' ? 'unread' : ''}`}
              onClick={() => nav(`/app/inbox/${m.id}`)}>
              <div className="row between">
                <span className="from grow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.sender_name}</span>
                {m.has_attachments && <Paperclip size={13} color="#8a8f9c" />}
                <span className="time">{m.received_at}</span>
              </div>
              <div className="subj">{m.subject}</div>
              <div className="row between">
                <div className="prev grow">{m.preview}</div>
                {m.result && (m.result.correct
                  ? <span className="chip chip-good"><CheckCircle2 size={12} />{m.result.points > 0 ? '+' : ''}{m.result.points}</span>
                  : <span className="chip chip-bad"><XCircle size={12} />{m.result.points}</span>)}
              </div>
            </button>
          ))}
        </div>
        <div className="reader">
          {id ? <EmailView key={id} id={id} onAnswered={load} onBack={() => nav('/app/inbox')} /> : (
            <div className="reader-empty">
              <InboxIcon size={40} strokeWidth={1.4} />
              <h3 style={{ margin: '10px 0 6px' }}>Pick an email to review</h3>
              <p className="small">Read each message as if it landed in your real work inbox. Inspect the sender, hover the links, then <b>report it</b> or <b>mark it safe</b>. Some are genuine - over-reporting costs points too.</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
