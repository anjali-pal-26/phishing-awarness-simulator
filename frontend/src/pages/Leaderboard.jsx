import { useEffect, useState } from 'react'
import { Medal } from 'lucide-react'
import { get } from '../api'
import { PageHeader } from '../components/Layout'
import { Meter, Spinner, initials } from '../components/ui'

const PODIUM = ['#ffb020', '#aab3c5', '#d08a52']

export default function Leaderboard() {
  const [d, setD] = useState(null)
  useEffect(() => { get('/leaderboard').then(setD) }, [])
  if (!d) return <Spinner />
  const top3 = d.top.slice(0, 3)

  return (
    <>
      <PageHeader title="Leaderboard" sub={`${d.total_players} people training${d.me ? ` · you're #${d.me.rank}` : ''}`} />
      <div className="page stack">
        <div className="grid g3">
          {top3.map((r, i) => (
            <div key={r.user_id} className="card row" style={{ gap: 14, borderTop: `4px solid ${PODIUM[i]}` }}>
              <div className="avatar" style={{ width: 46, height: 46, background: PODIUM[i] }}>{initials(r.name)}</div>
              <div className="grow">
                <div className="row"><Medal size={16} color={PODIUM[i]} /><b>{r.name}</b>{r.is_me && <span className="chip chip-brand">You</span>}</div>
                <div className="small muted">{r.department} · {r.level}</div>
              </div>
              <div style={{ fontFamily: 'var(--display)', fontSize: 24, fontWeight: 700 }}>{r.points}</div>
            </div>
          ))}
        </div>
        <div className="card table-wrap" style={{ padding: 8 }}>
          <table className="table">
            <thead><tr><th>#</th><th>Name</th><th>Department</th><th>Level</th><th>Answered</th><th>Accuracy</th><th style={{ textAlign: 'right' }}>Points</th></tr></thead>
            <tbody>
              {d.top.map(r => (
                <tr key={r.user_id} className={r.is_me ? 'is-me' : ''}>
                  <td><b>{r.rank}</b></td>
                  <td><div className="row"><div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{initials(r.name)}</div>{r.name}{r.is_me && <span className="chip chip-brand">You</span>}</div></td>
                  <td className="muted">{r.department}</td>
                  <td>{r.level}</td>
                  <td>{r.attempts}</td>
                  <td><div className="rate"><Meter value={r.accuracy} color="var(--series-1)" /><span>{r.accuracy}%</span></div></td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {d.me && d.me.rank > 20 && <div className="small muted" style={{ padding: 12 }}>You're #{d.me.rank} with {d.me.points} points.</div>}
          {d.top.length === 0 && <div className="empty">No one has answered yet. Be the first!</div>}
        </div>
      </div>
    </>
  )
}
