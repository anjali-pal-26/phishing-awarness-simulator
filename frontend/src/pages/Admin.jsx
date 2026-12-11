import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, AlertOctagon, BarChart3, Download, Edit3, FileText, Flag, Mail, MousePointerClick, Plus, RotateCcw, ShieldCheck, Trash2, Users, XCircle } from 'lucide-react'
import { api, del, get, patch, post } from '../api'
import { useAuth } from '../auth'
import { BarList, Columns } from '../components/Charts'
import { PageHeader } from '../components/Layout'
import { Difficulty, Meter, Spinner, Stat, StatusChip, useToast } from '../components/ui'

const EVENT_LABEL = {
  link_click: [MousePointerClick, 'clicked a link in', 'var(--warn)'],
  attachment_open: [FileText, 'opened an attachment in', 'var(--warn)'],
  data_submit: [AlertOctagon, 'submitted data from', 'var(--bad)'],
  report: [Flag, 'reported', 'var(--good)'],
  mark_safe: [ShieldCheck, 'marked safe', 'var(--text-2)'],
}

function Rate({ v, bad }) {
  return <div className="rate"><Meter value={v} color={bad && v > 0 ? 'var(--bad)' : 'var(--series-1)'} /><span>{v}%</span></div>
}

function riskChip(r) {
  if (r == null) return <span className="muted">–</span>
  const lvl = r < 20 ? 'good' : r < 45 ? 'warning' : 'critical'
  return <StatusChip level={lvl}>{r}</StatusChip>
}

function Overview() {
  const toast = useToast()
  const [d, setD] = useState(null)
  useEffect(() => { get('/admin/overview').then(setD).catch(e => toast(e.message, 'bad')) }, [toast])
  if (!d) return <Spinner />
  const k = d.kpis

  const exportCsv = async () => {
    try {
      const res = await api('/admin/export/attempts.csv', { raw: true })
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob); a.download = 'hookwise_attempts.csv'; a.click()
      URL.revokeObjectURL(a.href)
    } catch (e) { toast(e.message, 'bad') }
  }

  return (
    <div className="stack">
      <div className="row between wrap">
        <span className="muted small">{k.active_learners} of {k.users} users have started · {k.attempts} decisions recorded</span>
        <button className="btn btn-sm" onClick={exportCsv}><Download size={14} />Export CSV</button>
      </div>
      <div className="grid g4">
        <Stat icon={Flag} label="Phish report rate" value={k.report_rate} suffix="%" sub="of phishing emails were reported" />
        <Stat icon={MousePointerClick} label="Phish click rate" value={k.click_rate} suffix="%" sub="clicked a link in a phishing email" />
        <Stat icon={AlertOctagon} label="Data submission rate" value={k.submit_rate} suffix="%" sub="entered data on a fake page" />
        <Stat icon={BarChart3} label="Overall accuracy" value={k.accuracy} suffix="%" sub={`${k.false_positive_rate}% false-positive rate · avg ${k.avg_time_s}s`} />
      </div>
      <div className="grid g2">
        <div className="card">
          <div className="card-title"><h3>Daily activity</h3><span className="small muted">decisions · last 14 days</span></div>
          <Columns height={250} data={d.activity.map(a => ({ key: a.date, value: a.attempts, tip: <><b>{a.attempts}</b> decisions · {a.correct} correct · {a.date}</> }))}
            label={v => v ? new Date(v).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : ''} />
        </div>
        <div className="card">
          <div className="card-title"><h3>Accuracy by attack type</h3><span className="small muted">weakest first</span></div>
          <BarList rows={d.per_category.map(c => ({ label: c.category, value: c.accuracy, n: c.attempts }))} tip={r => `${r.label}: ${r.value}% over ${r.n} decisions`} />
        </div>
      </div>
      <div className="card table-wrap">
        <div className="card-title"><h3>Scenario performance</h3></div>
        <table className="table">
          <thead><tr><th>Email</th><th>Type</th><th>Difficulty</th><th>Answers</th><th>Accuracy</th><th>Reported</th><th>Clicked</th><th>Submitted</th></tr></thead>
          <tbody>
            {d.per_scenario.map(s => (
              <tr key={s.id}>
                <td><Link to={`/app/admin/scenarios/${s.id}`} style={{ color: 'var(--text)', fontWeight: 600 }}>{s.title}</Link>{!s.active && <span className="chip" style={{ marginLeft: 6 }}>inactive</span>}<div className="small muted">{s.category}</div></td>
                <td><span className={`chip ${s.is_phishing ? 'chip-bad' : 'chip-good'}`}>{s.is_phishing ? 'Phishing' : 'Legit'}</span></td>
                <td><Difficulty level={s.difficulty} /></td>
                <td>{s.attempts}</td>
                <td><Rate v={s.accuracy} /></td>
                <td><Rate v={s.report_rate} /></td>
                <td>{s.is_phishing ? <Rate v={s.click_rate} bad /> : <span className="muted">n/a</span>}</td>
                <td>{s.is_phishing ? <Rate v={s.submit_rate} bad /> : <span className="muted">n/a</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid g3">
        <div className="card">
          <div className="card-title"><h3>Departments</h3><span className="small muted">accuracy</span></div>
          <BarList rows={d.per_department.map(x => ({ label: x.department, value: x.accuracy, n: x.attempts }))} tip={r => `${r.label}: ${r.value}% over ${r.n} decisions`} />
        </div>
        <div className="card">
          <div className="card-title"><h3>Highest-risk learners</h3></div>
          <table className="table"><tbody>
            {d.risky_users.map(u => (
              <tr key={u.user_id}><td><b>{u.name}</b><div className="small muted">{u.department} · {u.accuracy}% accuracy</div></td><td style={{ textAlign: 'right' }}>{riskChip(u.risk_score)}</td></tr>
            ))}
          </tbody></table>
          {d.risky_users.length === 0 && <div className="empty small">No data yet</div>}
        </div>
        <div className="card">
          <div className="card-title"><h3>Live activity</h3><Activity size={16} color="var(--text-3)" /></div>
          <ul className="feed">
            {d.feed.map(e => {
              const [I, verb, c] = EVENT_LABEL[e.type] || [Mail, e.type, 'var(--text-2)']
              return <li key={e.id}><I size={15} color={c} style={{ flex: 'none', marginTop: 2 }} /><span><b>{e.user}</b> {verb} <i>{e.scenario}</i><div className="small muted">{new Date(e.at + 'Z').toLocaleString()}</div></span></li>
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}

function Scenarios() {
  const toast = useToast()
  const [list, setList] = useState(null)
  const load = () => get('/admin/scenarios').then(setList).catch(e => toast(e.message, 'bad'))
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async s => {
    if (!window.confirm(`Delete “${s.title}” and all its results?`)) return
    try { await del(`/admin/scenarios/${s.id}`); toast('Scenario deleted', 'good'); load() } catch (e) { toast(e.message, 'bad') }
  }
  if (!list) return <Spinner />
  return (
    <div className="card table-wrap">
      <div className="card-title"><h3>{list.length} scenarios</h3><Link className="btn btn-primary btn-sm" to="/app/admin/scenarios/new"><Plus size={15} />New scenario</Link></div>
      <table className="table">
        <thead><tr><th>Title</th><th>Sender</th><th>Type</th><th>Difficulty</th><th>Landing page</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {list.map(s => (
            <tr key={s.id}>
              <td><b>{s.title}</b><div className="small muted">{s.category}</div></td>
              <td className="mono small">{s.sender_email}</td>
              <td><span className={`chip ${s.is_phishing ? 'chip-bad' : 'chip-good'}`}>{s.is_phishing ? 'Phishing' : 'Legit'}</span></td>
              <td><Difficulty level={s.difficulty} /></td>
              <td className="small">{s.landing_type === 'none' ? <span className="muted">–</span> : s.landing_type}</td>
              <td>{s.active ? <span className="chip chip-good">Active</span> : <span className="chip">Hidden</span>}</td>
              <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                <Link className="btn btn-sm btn-ghost" to={`/app/admin/scenarios/${s.id}`} title="Edit"><Edit3 size={15} /></Link>
                <button className="btn btn-sm btn-ghost" onClick={() => remove(s)} title="Delete"><Trash2 size={15} color="var(--bad)" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function UsersTab() {
  const { user: me } = useAuth()
  const toast = useToast()
  const [list, setList] = useState(null)
  const load = () => get('/admin/users').then(setList).catch(e => toast(e.message, 'bad'))
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn, msg) => { try { await fn(); toast(msg, 'good'); load() } catch (e) { toast(e.message, 'bad') } }
  if (!list) return <Spinner />
  return (
    <div className="card table-wrap">
      <div className="card-title"><h3>{list.length} users</h3></div>
      <table className="table">
        <thead><tr><th>Name</th><th>Department</th><th>Role</th><th>Answered</th><th>Points</th><th>Accuracy</th><th>Risk</th><th></th></tr></thead>
        <tbody>
          {list.map(u => (
            <tr key={u.id}>
              <td><b>{u.name}</b><div className="small muted mono">{u.email}</div></td>
              <td>{u.department}</td>
              <td>
                <select className="select" style={{ padding: '5px 8px', width: 110 }} value={u.role} disabled={u.id === me.id}
                  onChange={e => act(() => patch(`/admin/users/${u.id}/role`, { role: e.target.value }), 'Role updated')}>
                  <option value="learner">learner</option><option value="admin">admin</option>
                </select>
              </td>
              <td>{u.attempts}</td>
              <td><b>{u.points}</b></td>
              <td>{u.attempts ? <Rate v={u.accuracy} /> : <span className="muted">–</span>}</td>
              <td>{riskChip(u.risk_score)}</td>
              <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                <button className="btn btn-sm btn-ghost" title="Reset progress" onClick={() => window.confirm(`Reset ${u.name}'s progress?`) && act(() => post(`/admin/users/${u.id}/reset`), 'Progress reset')}><RotateCcw size={15} /></button>
                {u.id !== me.id && <button className="btn btn-sm btn-ghost" title="Delete user" onClick={() => window.confirm(`Delete ${u.name}?`) && act(() => del(`/admin/users/${u.id}`), 'User deleted')}><XCircle size={15} color="var(--bad)" /></button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Admin() {
  const [tab, setTab] = useState('overview')
  const tabs = [['overview', BarChart3, 'Analytics'], ['scenarios', Mail, 'Scenarios'], ['users', Users, 'Users']]
  return (
    <>
      <PageHeader title="Admin console" sub="Campaign analytics, scenario authoring and user management.">
        <a className="btn btn-sm" href="/docs" target="_blank" rel="noreferrer">API docs</a>
      </PageHeader>
      <div className="page">
        <div className="tabs">
          {tabs.map(([k, I, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><I size={16} />{l}</button>)}
        </div>
        {tab === 'overview' && <Overview />}
        {tab === 'scenarios' && <Scenarios />}
        {tab === 'users' && <UsersTab />}
      </div>
    </>
  )
}
