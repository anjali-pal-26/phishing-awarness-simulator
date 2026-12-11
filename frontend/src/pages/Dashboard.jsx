import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Briefcase, CheckCircle2, Crosshair, Eye, Fish, Flame, Gauge, Link2, Mail, MousePointerClick, Scale, Target, Trophy, XCircle } from 'lucide-react'
import { get } from '../api'
import { useAuth } from '../auth'
import { AreaChart, BarList } from '../components/Charts'
import { PageHeader } from '../components/Layout'
import { Spinner, Stat, StatusChip } from '../components/ui'

const BADGE_ICONS = { fish: Fish, eye: Eye, link: Link2, scale: Scale, briefcase: Briefcase, flame: Flame, target: Target, trophy: Trophy }

function riskLevel(r) {
  if (r == null) return null
  if (r < 20) return ['good', 'Low risk']
  if (r < 45) return ['warning', 'Moderate risk']
  return ['critical', 'High risk']
}

export default function Dashboard() {
  const { user } = useAuth()
  const [s, setS] = useState(null)
  useEffect(() => { get('/stats/me').then(setS) }, [])
  if (!s) return <Spinner />

  const lvl = s.level
  const toNext = lvl.next_at ? lvl.next_at - s.total_points : 0
  const risk = riskLevel(s.risk_score)
  const remaining = s.completion.total - s.completion.done

  return (
    <>
      <PageHeader title={`Hi, ${user.name.split(' ')[0]}`} sub="Your phishing-awareness progress at a glance.">
        <Link className="btn btn-primary" to="/app/inbox"><Mail size={16} />{remaining > 0 ? `Review ${remaining} email${remaining > 1 ? 's' : ''}` : 'Open inbox'}</Link>
      </PageHeader>
      <div className="page stack">
        <div className="card" style={{ background: 'var(--ink)', color: '#fff', border: 0 }}>
          <div className="row between wrap" style={{ gap: 20 }}>
            <div>
              <div className="small" style={{ color: '#8592ad' }}>Current level</div>
              <div style={{ fontFamily: 'var(--display)', fontSize: 30, fontWeight: 700 }}><Award size={24} color="#ffb020" style={{ verticalAlign: -3 }} /> {lvl.name}</div>
              <div className="small" style={{ color: '#aeb8cf' }}>{lvl.next_name ? `${toNext} points to ${lvl.next_name}` : 'Top level reached - nice work!'}</div>
            </div>
            <div className="grow" style={{ maxWidth: 520, minWidth: 220 }}>
              <div className="row between small" style={{ color: '#aeb8cf', marginBottom: 6 }}>
                <span>{s.total_points} pts</span><span>{lvl.next_at ?? s.total_points} pts</span>
              </div>
              <div className="meter" style={{ background: '#24314f', height: 10 }}>
                <div style={{ width: `${lvl.next_at ? (100 * (s.total_points - lvl.floor)) / (lvl.next_at - lvl.floor) : 100}%`, background: 'var(--accent)' }} />
              </div>
              <div className="row between small" style={{ color: '#aeb8cf', marginTop: 10 }}>
                <span>Inbox completion</span><span>{s.completion.done}/{s.completion.total}</span>
              </div>
              <div className="meter" style={{ background: '#24314f', height: 6, marginTop: 4 }}>
                <div style={{ width: `${(100 * s.completion.done) / (s.completion.total || 1)}%`, background: '#5ee0b0' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="grid g4">
          <Stat icon={Trophy} label="Total points" value={s.total_points} sub={`${s.attempts} emails answered`} />
          <Stat icon={Crosshair} label="Accuracy" value={s.accuracy} suffix="%" sub={`${s.correct} correct decisions`} />
          <Stat icon={CheckCircle2} label="Phish caught" value={s.phish_caught} sub={<><XCircle size={13} color="var(--bad)" />{s.phish_missed} missed · {s.false_positives} false alarms</>} />
          <Stat icon={Gauge} label="Personal risk score" value={s.risk_score ?? '–'} suffix={s.risk_score != null ? '/100' : ''}
            sub={risk ? <StatusChip level={risk[0]}>{risk[1]}</StatusChip> : 'Answer an email to calculate'} />
        </div>

        <div className="grid g2">
          <div className="card">
            <div className="card-title"><h3>Points over time</h3><span className="small muted">cumulative</span></div>
            <AreaChart points={s.history.map(h => ({ x: h.n, y: h.points, note: `${h.title} (${h.delta > 0 ? '+' : ''}${h.delta})` }))} yLabel="points" />
          </div>
          <div className="card">
            <div className="card-title"><h3>Accuracy by attack type</h3><span className="small muted">% correct</span></div>
            <BarList rows={s.by_category.map(c => ({ label: c.category, value: c.accuracy, n: c.attempts }))}
              tip={r => `${r.label}: ${r.value}% correct across ${r.n} email${r.n > 1 ? 's' : ''}`} />
          </div>
        </div>

        <div className="grid g3">
          <div className="card">
            <div className="card-title"><h3>Risky behaviour</h3></div>
            {[
              [MousePointerClick, 'Phishing links clicked', s.links_clicked],
              [XCircle, 'Data entered on fake pages', s.data_submitted],
              [Mail, 'Malicious attachments opened', s.attachments_opened],
            ].map(([I, l, v]) => (
              <div className="row between" key={l} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                <span className="row"><I size={16} color="var(--text-2)" />{l}</span>
                <b style={{ color: v ? 'var(--bad)' : 'var(--good)' }}>{v}</b>
              </div>
            ))}
            <div className="row between" style={{ padding: '10px 0' }}>
              <span className="row muted">Average decision time</span><b>{s.avg_time_s}s</b>
            </div>
          </div>
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div className="card-title"><h3>Recent decisions</h3><Link className="small" to="/app/inbox">Open inbox →</Link></div>
            {s.recent.length === 0 ? <div className="empty small">No answers yet - head to the inbox to start.</div> : (
              <table className="table"><tbody>
                {s.recent.map(r => (
                  <tr key={r.scenario_id}>
                    <td>{r.correct ? <CheckCircle2 size={17} color="var(--good)" /> : <XCircle size={17} color="var(--bad)" />}</td>
                    <td><Link to={`/app/inbox/${r.scenario_id}`} style={{ color: 'var(--text)' }}>{r.subject}</Link></td>
                    <td><span className={`chip ${r.is_phishing ? 'chip-bad' : 'chip-good'}`}>{r.is_phishing ? 'Phishing' : 'Legit'}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{r.points > 0 ? '+' : ''}{r.points}</td>
                  </tr>
                ))}
              </tbody></table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Badges</h3><span className="small muted">{s.badges.filter(b => b.earned).length} of {s.badges.length} earned</span></div>
          <div className="badges">
            {s.badges.map(b => {
              const I = BADGE_ICONS[b.icon] || Award
              return (
                <div key={b.id} className={`badge ${b.earned ? 'earned' : ''}`}>
                  <div className="b-ico"><I size={20} /></div>
                  <div className="b-name">{b.name}</div>
                  <div className="b-desc">{b.description}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
