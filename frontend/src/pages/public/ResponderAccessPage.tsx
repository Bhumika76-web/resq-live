import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import api from '../../services/api'

type Application = { user_id?: number; full_name?: string; category: string; status: string }
export default function ResponderAccessPage() {
  const { user, accessToken, logout } = useAuth()
  const admin = user?.role === 'ADMIN'
  const path = admin ? '/admin/responder-access' : '/citizen/responder-access'
  const [rows, setRows] = useState<Application[]>([])
  const [category, setCategory] = useState('FLOOD')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function run(action?: string) {
    setBusy(true)
    setMessage('')
    const config = { headers: { Authorization: `Bearer ${accessToken}` } }
    try {
      if (action) await api.post(action, admin ? {} : { category }, config)
      const result = await api.get<Application[]>(path, config)
      setRows(result.data)
      setMessage(action ? 'Saved successfully.' : 'Applications refreshed.')
    } catch { setMessage('Request failed. If your role changed, sign out and sign in again.') }
    finally { setBusy(false) }
  }
  return <section style={{display:'grid',gap:20,maxWidth:800}}>
    <h1>{admin ? 'Responder applications' : 'Apply as a responder'}</h1>
    <p>Portfolio simulation only. Approved responders receive a simulated Agra location and readiness score. No real emergency credentials are verified.</p>
    {!admin && <><label>Specialization <select value={category} onChange={e=>setCategory(e.target.value)}>{['FLOOD','FIRE','EARTHQUAKE','MEDICAL_EMERGENCY','ACCIDENT'].map(c=><option key={c}>{c}</option>)}</select></label><button className="primary-button" disabled={busy} onClick={()=>{void run(path)}}>Submit application</button><button disabled={busy} onClick={()=>{void logout()}}>Sign out after approval</button></>}
    <button className="primary-button" disabled={busy} onClick={()=>{void run()}}>Refresh applications</button>
    <p role="status">{message}</p>
    {rows.map((r,i)=><article key={r.user_id ?? i} style={{background:'white',padding:20,border:'1px solid #dedfd7'}}><strong>{r.full_name ?? 'Your application'}</strong><p>{r.category} / {r.status}</p>{admin && r.status==='PENDING' && <button className="primary-button" disabled={busy} onClick={()=>{void run(`${path}/${r.user_id}/approve`)}}>Approve simulated responder</button>}</article>)}
  </section>
}
