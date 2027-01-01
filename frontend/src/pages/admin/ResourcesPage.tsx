import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { useRealtime } from '../../hooks/useRealtime'
import LiveConnection from '../../components/ui/LiveConnection'
import '../../styles/incidents.css'
import '../../styles/resources.css'
type Stock = {id:number;name:string;total:number;available:number}
type Allocation = {id:number;incidentId:number;name:string;quantity:number;released:boolean|number}
export default function ResourcesPage(){
 const {accessToken,user}=useAuth()
 const admin=user?.role==='ADMIN'
 const [stock,setStock]=useState<Stock[]>([])
 const [allocations,setAllocations]=useState<Allocation[]>([])
 const [incident,setIncident]=useState('')
 const [resource,setResource]=useState('')
 const [quantity,setQuantity]=useState('1')
 const [suggestions,setSuggestions]=useState<string[]>([])
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 const load=useCallback(async()=>{if(!accessToken)return;const config={headers:{Authorization:`Bearer ${accessToken}`}};try{if(admin){const [s,a]=await Promise.all([api.get<Stock[]>('/admin/resources',config),api.get<Allocation[]>('/admin/resources/allocations',config)]);setStock(s.data);setAllocations(a.data)}else{setAllocations((await api.get<Allocation[]>('/responder/resources',config)).data)}setError('')}catch{setError('Unable to load resources. Try refreshing.')}},[accessToken,admin])
 useEffect(()=>{const timer=window.setTimeout(()=>{void load()},0);return()=>window.clearTimeout(timer)},[load])
 const connection=useRealtime(()=>{void load()})
 async function action(path:string,body?:object){setBusy(true);setError('');try{await api.post(path,body,{headers:{Authorization:`Bearer ${accessToken}`}});await load()}catch{setError('Request failed. Check incident status and available quantity.')}finally{setBusy(false)}}
 async function recommend(){try{setSuggestions((await api.get<string[]>(`/admin/resources/recommendations/${Number(incident)}`,{headers:{Authorization:`Bearer ${accessToken}`}})).data)}catch{setError('Enter a valid incident ID.')}}
 return <section className="incident-workspace resource-workspace"><header><p className="incident-kicker">LOGISTICS / DEMO MODE</p><h1>Resource coordination</h1><p>Track simulated supplies and deployment.</p><LiveConnection status={connection}/><Link to={admin?'/admin/dashboard':'/responder/dashboard'}>Back to operations</Link></header>
 {error&&<p role="alert">{error}</p>}<button className="incident-secondary" onClick={()=>void load()}>Refresh inventory</button>
 {admin&&<><div className="resource-grid">{stock.map(s=><article className="incident-panel" key={s.id}><h3>{s.name}</h3><strong>{s.available} / {s.total}</strong><progress value={s.available} max={s.total||1}/><p>{s.total-s.available} deployed</p></article>)}</div><form className="incident-panel" onSubmit={e=>{e.preventDefault();void action('/admin/resources/allocations',{incidentId:Number(incident),resourceId:Number(resource),quantity:Number(quantity)})}}><h2>Allocate supplies</h2><label>Incident ID<input required type="number" min="1" value={incident} onChange={e=>{setIncident(e.target.value);setSuggestions([])}}/></label><button type="button" disabled={!incident||busy} onClick={()=>void recommend()}>Suggest resources</button>{suggestions.length>0&&<p>{suggestions.join(' Â· ')}</p>}<label>Resource<select required value={resource} onChange={e=>setResource(e.target.value)}><option value="">Select resource</option>{stock.map(s=><option key={s.id} value={s.id}>{s.name} ({s.available} available)</option>)}</select></label><label>Quantity<input required type="number" min="1" max="10000" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label><button className="incident-primary" disabled={busy}>Allocate</button></form></>}
 <div className="incident-panel"><h2>Allocation register</h2>{allocations.length===0&&<p>No allocations yet.</p>}{allocations.map(a=><div className="resource-record" key={a.id}><div><strong>{a.name} Ã— {a.quantity}</strong><p>Incident #{a.incidentId} Â· {a.released?'Released':'Deployed'}</p></div>{admin&&!a.released&&<button disabled={busy} onClick={()=>void action(`/admin/resources/allocations/${a.id}/release`)}>Release</button>}</div>)}</div></section>
}
