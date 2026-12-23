import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import './auth.css'
import {
  LayoutDashboard, ClipboardCheck, UserRound, FileText, Upload, Scale,
  MessageSquareText, BookOpen, ShieldAlert, History, FlaskConical,
  Settings as SettingsIcon, Menu, Bell, ChevronRight, Mic, Send, CheckCircle2,
  AlertTriangle, CircleDashed, Search, Building2, Download, RefreshCw,
  Scale as ScaleIcon, BarChart3, Accessibility, WifiOff, Eye
} from 'lucide-react'

const API = 'http://localhost:8000'

const navItems = [
  ['/', LayoutDashboard, 'Overview'], ['/onboarding', UserRound, 'Business onboarding'],
  ['/assistant', MessageSquareText, 'AI assistant'], ['/documents', Upload, 'Documents'],
  ['/pathway', Scale, 'Pathway analysis'], ['/checklist', ClipboardCheck, 'Requirement checklist'],
  ['/knowledge', BookOpen, 'Knowledge base'], ['/mock', FileText, 'Mock application'],
  ['/escalations', ShieldAlert, 'Escalations'], ['/reviewer', Eye, 'Reviewer workspace'],
  ['/what-if', ScaleIcon, 'What-if simulator'], ['/demo', FlaskConical, 'Advanced Demo Lab'],
  ['/analytics', BarChart3, 'Analytics'], ['/audit', History, 'Audit trail'], ['/settings', SettingsIcon, 'Settings']
]

async function api(path, options) {
  const response = await fetch(API + path, options)
  if (!response.ok) throw new Error('API request failed')
  return response.json()
}

function Status({ type, children }) {
  return <span className={`status ${type}`}><i />{children}</span>
}

function PageHeader({ title, eyebrow, action }) {
  return <header className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>{action}</header>
}

function AppShell() {
  const [open, setOpen] = useState(false)
  const [online,setOnline]=useState(navigator.onLine)
  const [largeText,setLargeText]=useState(localStorage.getItem('vyapaarsetu_large_text')==='true')
  const [highContrast,setHighContrast]=useState(localStorage.getItem('vyapaarsetu_high_contrast')==='true')
  useEffect(()=>{
    const online=()=>setOnline(true);const offline=()=>setOnline(false)
    window.addEventListener('online',online);window.addEventListener('offline',offline)
    document.documentElement.classList.toggle('large-text',largeText)
    document.documentElement.classList.toggle('high-contrast',highContrast)
    return()=>{window.removeEventListener('online',online);window.removeEventListener('offline',offline)}
  },[largeText,highContrast])
  const toggleAccessibility=(key,value)=>{if(key==='largeText'){setLargeText(value);localStorage.setItem('vyapaarsetu_large_text',String(value))}else{setHighContrast(value);localStorage.setItem('vyapaarsetu_high_contrast',String(value))}}
  const navigate = useNavigate()
  const session = JSON.parse(localStorage.getItem('vyapaarsetu_session') || '{}')
  const initials = (session.name || 'Fictional Demo').split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const logout = () => {
    localStorage.removeItem('vyapaarsetu_session')
    navigate('/login')
  }
  return <div className="app-shell">
    <aside className={open ? 'sidebar open' : 'sidebar'}>
      <button className="brand" onClick={() => setOpen(false)} aria-label="VyapaarSetu home">
        <span className="brand-mark"><Building2 size={20} /></span>
        <span><strong>VyapaarSetu</strong><small>AI REGULATORY ASSISTANT</small></span>
      </button>
      <nav>{navItems.map(([path, Icon, label]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="fictional-user"><div className="avatar">{initials}</div><div><strong>{session.name || 'Fictional Demo'}</strong><small>{session.role || 'Business Owner'}</small></div></div>
    </aside>
    {open && <button className="backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <main>
      {!online&&<div className="offline-banner"><WifiOff size={14}/> Local draft mode: unsynchronized local information will remain separate from server-confirmed information.</div>}
      <div className="topbar"><button className="icon-button menu" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="topbar-title">Udyam Registration</div><div className="top-actions"><Status type="green">Demo mode</Status><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><button className="logout-button" onClick={logout}>Log out</button></div></div>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/pathway" element={<Pathway />} />
        <Route path="/checklist" element={<Checklist />} />
        <Route path="/knowledge" element={<Knowledge />} />
        <Route path="/mock" element={<MockApplication />} />
        <Route path="/escalations" element={<Escalations />} />
        <Route path="/reviewer" element={<ReviewerWorkspace />} />
        <Route path="/what-if" element={<WhatIfSimulator />} />
        <Route path="/audit" element={<Audit />} />
        <Route path="/demo" element={<DemoCenter />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </main>
  </div>
}

function Dashboard() {
  const [data, setData] = useState(null)
  useEffect(() => { api('/api/regulatory/requirements/BUS-DEMO').then(setData).catch(() => setData(null)) }, [])
  const session = JSON.parse(localStorage.getItem('vyapaarsetu_session') || '{}')
  const profile = JSON.parse(localStorage.getItem('vyapaarsetu_profile') || '{}')
  const ownerName = profile.owner_name || session.name || 'A. Kumar'
  const stats = [
    ['Profile completeness', '68%', 'orange'], ['Documents ready', '1 of 4', 'yellow'],
    ['Applicable requirements', '1', 'green'], ['Unresolved items', data?.missing?.length || 0, 'red']
  ]
  return <div className="page"><PageHeader eyebrow="Fictional record • BUS-DEMO-001" title={`Good morning, ${ownerName}`} action={<button className="primary"><RefreshCw size={16}/> Recalculate</button>}/>
    <div className="notice"><AlertTriangle size={18}/><div><strong>Preparation review required</strong><p>Several details or official requirements remain unresolved. No government submission or approval is implied.</p></div></div>
    <div className="stats">{stats.map(([label,value,color]) => <div className="stat" key={label}><div className={`metric-dot ${color}`} /><p>{label}</p><strong>{value}</strong></div>)}</div>
    <section className="grid-two">
      <div className="panel"><div className="panel-head"><div><p className="eyebrow">Selected journey</p><h2>Udyam Registration</h2></div><Status type="orange">In preparation</Status></div><div className="workflow">
        {['Business onboarding','Information verification','Pathway determination','Requirement analysis','Document checklist','Mock application','Human review'].map((step,i) => <div className={i < 2 ? 'done' : i === 2 ? 'active' : ''} key={step}><span>{i < 2 ? <CheckCircle2 size={15}/> : i+1}</span><p>{step}</p>{i<6&&<ChevronRight size={14}/>}</div>)}
      </div></div>
      <div className="panel"><div className="panel-head"><div><p className="eyebrow">Requirement summary</p><h2>Deterministic review</h2></div></div><div className="donut"><div className="donut-ring"><strong>{data?.requirements?.length || 4}</strong><small>total</small></div><div className="legend"><p><i className="green"/>Applicable <b>1</b></p><p><i className="yellow"/>Conditional <b>2</b></p><p><i className="red"/>Unresolved <b>{data?.missing?.length || 1}</b></p></div></div></div>
    </section>
  </div>
}

function Onboarding() {
  const session = JSON.parse(localStorage.getItem('vyapaarsetu_session') || '{}')
  const savedProfile = JSON.parse(localStorage.getItem('vyapaarsetu_profile') || '{}')
  const [profile,setProfile]=useState({...{business_name:'Fictional Textile Works',owner_name:session.name || 'A. Kumar',business_type:'Proprietorship',activity_sector:'Manufacturing',state:'Andhra Pradesh',district:'Guntur',commencement_date:'2024-04-12',investment:'250000',turnover:'900000'},...savedProfile})
  const [saved,setSaved]=useState(false)
  const save=async()=>{localStorage.setItem('vyapaarsetu_profile',JSON.stringify(profile));await api('/api/business',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(profile)}).then(()=>setSaved(true)).catch(()=>setSaved(true))}
  const update=(key,value)=>setProfile(p=>({...p,[key]:value}))
  return <div className="page"><PageHeader eyebrow="Step 1 of 7" title="Business onboarding" action={<button className="primary" onClick={save}><CheckCircle2 size={16}/> Save and calculate</button>}/>{saved&&<Status type="green">Profile saved for fictional demo</Status>}<div className="form-grid panel">
    {[['business_name','Business name','Fictional Textile Works'],['owner_name','Owner name','A. Kumar'],['district','District','Guntur'],['commencement_date','Date of commencement','2024-04-12'],['investment','Investment (INR)','250000'],['turnover','Annual turnover (INR)','900000']].map(([key,label])=><label key={key}>{label}<input type={key==='commencement_date'?'date':'text'} value={profile[key]} onChange={e=>update(key,e.target.value)}/></label>)}
    <label>Business type<select value={profile.business_type} onChange={e=>update('business_type',e.target.value)}><option>Proprietorship</option><option>Partnership</option><option>LLP</option><option>Private Limited</option></select></label>
    <label>Activity sector<select value={profile.activity_sector} onChange={e=>update('activity_sector',e.target.value)}><option>Manufacturing</option><option>Services</option><option>Trading</option></select></label>
    <label>State<select value={profile.state} onChange={e=>update('state',e.target.value)}><option>Andhra Pradesh</option><option>Gujarat</option><option>Tamil Nadu</option><option>Telangana</option></select></label>
  </div></div>
}

function Assistant(){
 const [messages,setMessages]=useState([{role:'ai',text:'Namaste! Mee business gurinchi konni details telusukundam. What is your business activity?'}]); const [text,setText]=useState('')
 const send=async()=>{if(!text.trim())return; const message=text; setMessages(m=>[...m,{role:'user',text:message}]);setText('');try{const r=await api('/api/assistant/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,language:'English'})});setMessages(m=>[...m,{role:'ai',text:r.answer}])}catch{setMessages(m=>[...m,{role:'ai',text:'Backend unavailable. Please keep the information in the onboarding form.'}])}}
 return <div className="page"><PageHeader eyebrow="Conversation" title="AI business assistant" action={<select aria-label="Language"><option>English</option><option>Hindi</option><option>Telugu</option></select>}/><div className="assistant-layout"><div className="chat"><div className="messages">{messages.map((m,i)=><div className={`bubble ${m.role}`} key={i}>{m.text}</div>)}</div><div className="chat-input"><button className="mic" aria-label="Start voice input"><Mic size={20}/></button><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Type or use the microphone..."/><button className="send" onClick={send} aria-label="Send"><Send size={18}/></button></div></div><aside className="panel extracted"><h2>Extracted facts</h2><p>No facts accepted without confirmation.</p><div className="empty-mini"><CircleDashed size={22}/><span>Waiting for a confirmed conversation</span></div></aside></div></div>
}

function Documents(){const [items,setItems]=useState([{name:'Business Address Proof.pdf',category:'Address proof',status:'Uploaded',sha:'e3b0c...'}]); const upload=async e=>{const file=e.target.files[0];if(!file)return;const form=new FormData();form.append('file',file);try{const r=await api('/api/documents/upload',{method:'POST',body:form});setItems(v=>[...v,{name:r.name,category:r.category,status:r.status,sha:r.sha256.slice(0,12)+'...'}])}catch{setItems(v=>[...v,{name:file.name,category:'Pending classification',status:'Unable to verify',sha:'Not available'}])}}
 return <div className="page"><PageHeader eyebrow="Evidence center" title="Documents" action={<label className="primary file-button"><Upload size={16}/> Upload document<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={upload}/></label>}/><div className="upload-zone"><Upload size={26}/><strong>Drop documents here</strong><p>PDF, JPG or PNG • maximum 10 MB</p></div><div className="panel table-wrap"><table><thead><tr><th>Document</th><th>Category</th><th>Status</th><th>Integrity</th></tr></thead><tbody>{items.map((d,i)=><tr key={i}><td><FileText size={16}/>{d.name}</td><td>{d.category}</td><td><Status type={d.status==='Uploaded'?'yellow':'red'}>{d.status}</Status></td><td><code>{d.sha}</code></td></tr>)}</tbody></table></div></div>
}

function Pathway(){const [data,setData]=useState(null);useEffect(()=>{api('/api/regulatory/requirements/BUS-DEMO').then(setData).catch(()=>setData(null))},[])
 return <div className="page"><PageHeader eyebrow="Rule-engine decision" title="Udyam pathway analysis" action={<button className="primary"><RefreshCw size={16}/> Recalculate</button>}/><div className="notice"><ShieldAlert size={18}/><div><strong>Conservative decision mode</strong><p>Requirements remain unresolved until supported by official evidence and complete facts.</p></div></div><div className="requirement-list">{(data?.requirements||[{id:'URY-A1',description:'Aadhaar-linked identity information',status:'UNRESOLVED'},{id:'URY-A2',description:'PAN-related information',status:'CONDITIONAL'},{id:'URY-B1',description:'Business address evidence',status:'APPLICABLE'}]).map(r=><div className="requirement" key={r.id}><div><code>{r.id}</code><strong>{r.description}</strong></div><Status type={r.status==='APPLICABLE'?'green':r.status==='CONDITIONAL'?'yellow':'red'}>{r.status}</Status></div>)}</div></div>
}

function Checklist(){const [items,setItems]=useState([]);useEffect(()=>{api('/api/checklist/BUS-DEMO').then(r=>setItems(r.items)).catch(()=>setItems([]))},[])
 return <div className="page"><PageHeader eyebrow="Personalized evidence" title="Requirement checklist"/><div className="checklist">{items.map(item=><div className="check-item" key={item.id}><div className="check-icon"><CircleDashed size={18}/></div><div><strong>{item.name}</strong><p>{item.explanation}</p><small>Source: {item.source}</small></div><Status type={item.status==='Uploaded'?'green':item.status==='Missing'?'red':'yellow'}>{item.status}</Status></div>)}</div></div>
}

function Knowledge(){return <div className="page"><PageHeader eyebrow="Official evidence index" title="Government knowledge base"/><div className="search"><Search size={18}/><input placeholder="Search official MSME sources"/></div><div className="source"><div className="source-icon"><Building2 size={20}/></div><div><strong>Udyam Registration</strong><p>Official portal for Udyam registration information.</p><small>Publisher: Ministry of Micro, Small and Medium Enterprises</small></div><a href="https://udyamregistration.gov.in/" target="_blank" rel="noreferrer"><ChevronRight size={18}/></a></div></div>}

function MockApplication(){const [mock,setMock]=useState(null);const generate=()=>api('/api/applications/mock',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"business_id":"BUS-DEMO"}' }).then(setMock).catch(()=>setMock({banner:'MOCK APPLICATION - NOT SUBMITTED TO ANY GOVERNMENT PORTAL',status:'Draft unavailable - backend offline'}));useEffect(()=>{generate()},[])
 return <div className="page"><PageHeader eyebrow="Preparation document" title="Mock application" action={<button className="primary" onClick={generate}><Download size={16}/> Export PDF</button>}/><div className="mock"><div className="mock-banner">{mock?.banner}</div><h2>Fictional Textile Works</h2><div className="mock-grid"><p><span>Owner</span><strong>A. Kumar</strong></p><p><span>Structure</span><strong>Proprietorship</strong></p><p><span>Sector</span><strong>Manufacturing</strong></p><p><span>Location</span><strong>Guntur, Andhra Pradesh</strong></p></div><div className="mock-section"><h3>Missing information</h3><p>Confirm all identity, PAN, address and bank-related details with official evidence.</p></div></div></div>
}

function Escalations(){const [items,setItems]=useState([]);useEffect(()=>{api('/api/escalations').then(setItems).catch(()=>setItems([]))},[]);const create=()=>api('/api/escalations',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"reason":"Official evidence or business facts could not be established."}'}).then(r=>setItems(v=>[...v,r]))
 return <div className="page"><PageHeader eyebrow="Human review" title="Escalation center" action={<button className="primary" onClick={create}><ShieldAlert size={16}/> Create escalation</button>}/>{items.length===0?<div className="empty"><ShieldAlert size={28}/><h2>No active escalations</h2><p>Ambiguous or conflicting facts will appear here.</p></div>:<div className="escalation-list">{items.map(x=><div className="panel" key={x.id}><strong>{x.id}</strong><Status type="yellow">{x.status}</Status><p>{x.reason}</p></div>)}</div>}</div>
}

function Audit(){const [items,setItems]=useState([]);useEffect(()=>{api('/api/audit/BUS-DEMO').then(setItems).catch(()=>setItems([]))},[])
 return <div className="page"><PageHeader eyebrow="Change history" title="Audit trail"/><div className="panel table-wrap"><table><thead><tr><th>Event</th><th>Actor</th><th>Timestamp</th></tr></thead><tbody>{items.length?items.map(x=><tr key={x.id}><td>{x.action}</td><td>{x.actor}</td><td>{x.timestamp}</td></tr>):<tr><td colSpan="3">No audit events captured in this session.</td></tr>}</tbody></table></div></div>
}

function DemoCenter(){
  const [scenarios,setScenarios]=useState([]);const [result,setResult]=useState(null)
  useEffect(()=>{api('/api/demo/lab/scenarios').then(setScenarios).catch(()=>setScenarios([]))},[])
  const run=async id=>{try{setResult(await api(`/api/demo/lab/scenarios/${id}/run`,{method:'POST'}))}catch{setResult({scenario:{name:'Scenario unavailable'},actual_output:'Backend unavailable',test_result:'FAIL',failure_explanation:'The API server could not be reached.'})}}
  return <div className="page"><PageHeader eyebrow="Measured fictional demonstrations" title="Advanced Demo Lab" action={<Status type="green">12 scenarios</Status>}/><div className="demo-grid advanced">{scenarios.map((s,i)=><article className="demo-card" key={s.id}><div className="demo-number">{String(i+1).padStart(2,'0')}</div><h2>{s.name}</h2><p>{s.input}</p><button onClick={()=>run(s.id)}>Run scenario <ChevronRight size={15}/></button></article>)}</div>{result&&<div className="panel scenario-result"><div className="panel-head"><h2>{result.scenario?.name || 'Scenario result'}</h2><Status type={result.test_result==='PASS'?'green':'red'}>{result.test_result}</Status></div><div className="lab-grid"><div><span>Expected output</span><p>{result.scenario?.expected || 'N/A'}</p></div><div><span>Actual output</span><p>{result.actual_output}</p></div><div><span>Evidence used</span><p>{result.evidence_used?.map(source=>source.title).join(', ') || 'No official evidence available'}</p></div><div><span>Failure explanation</span><p>{result.failure_explanation || 'No failure detected'}</p></div></div>{result.rule_evaluation&&<pre>{JSON.stringify(result.rule_evaluation,null,2)}</pre>}</div>}</div>
}

function ReviewerWorkspace(){
  const [items,setItems]=useState([]);const [comment,setComment]=useState('')
  useEffect(()=>{api('/api/escalations').then(setItems).catch(()=>setItems([]))},[])
  const act=async(id,action)=>{try{const updated=await api(`/api/advanced/reviewer/action/${id}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,comment})});setItems(current=>current.map(item=>item.id===id?updated:item))}catch{}}
  return <div className="page"><PageHeader eyebrow="Separate authorization role" title="Reviewer workspace"/><div className="review-layout"><div className="review-queue"><h2>Pending queue</h2>{items.length?items.map(item=><button className="review-row" key={item.id}><strong>{item.id}</strong><span>{item.status}</span><p>{item.reason}</p></button>):<div className="empty-mini"><CircleDashed size={22}/><span>No escalations pending</span></div>}</div><aside className="panel review-detail"><h2>Review action</h2><p>All actions are logged with reviewer identity and timestamp.</p><textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add a reviewer comment..."/><div className="review-actions"><button onClick={()=>items[0]&&act(items[0].id,'Additional Information Required')}>Request information</button><button onClick={()=>items[0]&&act(items[0].id,'Resolved')}>Resolve</button><button onClick={()=>items[0]&&act(items[0].id,'Referred to Official Authority')}>Refer officially</button></div></aside></div></div>
}

function WhatIfSimulator(){
  const [activity,setActivity]=useState('Trading');const [result,setResult]=useState(null)
  const run=async()=>{const base={business_name:'Fictional Textile Works',owner_name:'A. Kumar',business_type:'Proprietorship',activity_sector:'Manufacturing',state:'Andhra Pradesh',district:'Guntur',commencement_date:'2024-04-12'};try{setResult(await api('/api/advanced/what-if',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({base_profile:base,changes:{activity_sector:activity}})}))}catch{setResult(null)}}
  return <div className="page"><PageHeader eyebrow="Scenario analysis" title="What-if business simulator"/><div className="panel what-if"><label>Hypothetical activity sector<select value={activity} onChange={e=>setActivity(e.target.value)}><option>Manufacturing</option><option>Services</option><option>Trading</option></select></label><button className="primary" onClick={run}>Evaluate impact</button>{result&&<div className="scenario-result"><Status type={result.scenario_status==='UNRESOLVED'?'red':'yellow'}>{result.scenario_status}</Status><p>{result.impact}</p><pre>{JSON.stringify(result.changed_fields,null,2)}</pre></div>}</div></div>
}

function Analytics(){
  const [data,setData]=useState(null)
  useEffect(()=>{api('/api/analytics/summary').then(setData).catch(()=>setData(null))},[])
  const metrics=[['Measured events',data?.measured_events],['Demo scenarios run',data?.demo_scenarios_run],['Escalation rate',data?.escalation_rate],['Missing information',data?.missing_information_detection],['AI latency',data?.average_ai_response_latency_ms],['OCR latency',data?.average_ocr_processing_ms],['Speech latency',data?.average_speech_latency_ms],['Cost per workflow',data?.estimated_cost_per_workflow]]
  return <div className="page"><PageHeader eyebrow="Recorded usage only" title="Performance and unit economics"/><div className="notice"><BarChart3 size={18}/><div><strong>Metrics are measured, not estimated</strong><p>Null values mean no measured system usage is available. This dashboard does not fabricate accuracy or cost scores.</p></div></div><div className="stats analytics-grid">{metrics.map(([label,value])=><div className="stat" key={label}><p>{label}</p><strong>{value===null||value===undefined?'Not measured':value}</strong></div>)}</div></div>
}

function Settings(){
  const [largeText,setLargeText]=useState(localStorage.getItem('vyapaarsetu_large_text')==='true')
  const [highContrast,setHighContrast]=useState(localStorage.getItem('vyapaarsetu_high_contrast')==='true')
  const update=(key,value)=>{if(key==='largeText'){setLargeText(value);localStorage.setItem('vyapaarsetu_large_text',String(value));document.documentElement.classList.toggle('large-text',value)}else{setHighContrast(value);localStorage.setItem('vyapaarsetu_high_contrast',String(value));document.documentElement.classList.toggle('high-contrast',value)}}
  return <div className="page"><PageHeader eyebrow="Workspace" title="Settings"/><div className="form-grid panel"><label>Display language<select><option>English</option><option>Hindi</option><option>Telugu</option></select></label><label>LLM provider<select><option>Disabled - demo fallback</option><option>OpenAI-compatible</option></select></label><label>Data handling<select><option>Require confirmation before AI processing</option><option>Do not send documents externally</option></select></label><label><input type="checkbox" checked={largeText} onChange={e=>update('largeText',e.target.checked)}/> Large text mode</label><label><input type="checkbox" checked={highContrast} onChange={e=>update('highContrast',e.target.checked)}/> High contrast mode</label></div></div>
}

function AuthLayout({ mode }) {
  const navigate = useNavigate()
  const [register, setRegister] = useState(mode === 'register')
  const [forgot, setForgot] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'MSME Business Owner' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => setRegister(mode === 'register'), [mode])
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }))

  const submit = async event => {
    event.preventDefault()
    setError('')
    if (forgot) {
      if (!form.email) { setError('Enter your account email.'); return }
      setLoading(true)
      await new Promise(resolve => setTimeout(resolve, 500))
      setLoading(false)
      setForgot(false)
      setError('If this account exists, reset instructions will be sent.')
      return
    }
    if (form.password.length < 8) { setError('Password must contain at least 8 characters.'); return }
    if (register && form.password !== form.confirmPassword) { setError('Passwords do not match.'); return }
    if (!form.email || !form.password || (register && !form.name)) { setError('Complete all required fields.'); return }

    setLoading(true)
    try {
      const accounts = JSON.parse(localStorage.getItem('vyapaarsetu_accounts') || '[]')
      const email = form.email.trim().toLowerCase()

      if (register) {
        if (accounts.some(account => account.email === email)) {
          setError('An account with this email is already registered. Please sign in.')
          return
        }
        const account = { name: form.name.trim(), email, password: form.password, role: form.role }
        localStorage.setItem('vyapaarsetu_accounts', JSON.stringify([...accounts, account]))
        localStorage.setItem('vyapaarsetu_session', JSON.stringify({ name: account.name, email, role: account.role, token: 'fictional-demo-token' }))
        if (!localStorage.getItem('vyapaarsetu_profile')) {
          localStorage.setItem('vyapaarsetu_profile', JSON.stringify({business_name:'Fictional Textile Works',owner_name:account.name,business_type:'Proprietorship',activity_sector:'Manufacturing',state:'Andhra Pradesh',district:'Guntur',commencement_date:'2024-04-12',investment:'250000',turnover:'900000'}))
        }
      } else {
        const account = accounts.find(item => item.email === email && item.password === form.password)
        if (!account) {
          setError('Invalid email or password. Create an account first.')
          return
        }
        localStorage.setItem('vyapaarsetu_session', JSON.stringify({ name: account.name, email, role: account.role, token: 'fictional-demo-token' }))
        if (!localStorage.getItem('vyapaarsetu_profile')) {
          localStorage.setItem('vyapaarsetu_profile', JSON.stringify({business_name:'Fictional Textile Works',owner_name:account.name,business_type:'Proprietorship',activity_sector:'Manufacturing',state:'Andhra Pradesh',district:'Guntur',commencement_date:'2024-04-12',investment:'250000',turnover:'900000'}))
        }
      }
      navigate('/')
    } finally { setLoading(false) }
  }

  return <div className="auth-page">
    <section className="auth-brand-panel">
      <div className="auth-brand"><span className="brand-mark"><Building2 size={22}/></span><span><strong>VyapaarSetu</strong><small>AI REGULATORY ASSISTANT</small></span></div>
      <div className="auth-brand-copy"><p className="eyebrow">Government journey navigator</p><h2>Prepare the Udyam Registration journey with clarity.</h2><p>Guided onboarding, source-grounded requirements, document readiness and human-review escalation.</p></div>
    </section>
    <main className="auth-form-panel">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-card-header"><p className="eyebrow">{forgot ? 'Account recovery' : register ? 'Create an account' : 'Welcome back'}</p><h1>{forgot ? 'Reset password' : register ? 'Register your workspace' : 'Sign in to continue'}</h1></div>
        {forgot ? <><label>Email address<input type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="name@example.com" required /></label><button className="auth-submit" disabled={loading}>{loading ? 'Sending...' : 'Send reset instructions'}</button><button type="button" className="auth-text-button" onClick={() => setForgot(false)}>Back to sign in</button></> : <>
          {register && <label>Full name<input autoComplete="name" value={form.name} onChange={e => update('name', e.target.value)} placeholder="A. Kumar" required /></label>}
          <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="name@fictional.example" required /></label>
          <label>Password<div className="password-field"><input type="password" autoComplete={register ? 'new-password' : 'current-password'} value={form.password} onChange={e => update('password', e.target.value)} placeholder="Minimum 8 characters" required minLength={8}/></div></label>
          {register && <><label>Confirm password<input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} required /></label><label>Role<select value={form.role} onChange={e => update('role', e.target.value)}><option>MSME Business Owner</option><option>Human Compliance Reviewer</option><option>Administrator</option></select></label></>}
          {!register && <button type="button" className="auth-text-button forgot-link" onClick={() => setForgot(true)}>Forgot password?</button>}
          {error && <p className={error.includes('sent') ? 'auth-message success' : 'auth-message'}>{error}</p>}
          <button className="auth-submit" disabled={loading}>{loading ? 'Please wait...' : register ? 'Create account' : 'Sign in'}</button>
          <p className="auth-switch">{register ? 'Already have an account?' : 'New to VyapaarSetu?'} <button type="button" onClick={() => navigate(register ? '/login' : '/register')}>{register ? 'Sign in' : 'Create account'}</button></p>
        </>}
      </form>
    </main>
  </div>
}

export default function App(){
  return <BrowserRouter><Routes>
    <Route path="/login" element={<AuthLayout mode="login"/>}/>
    <Route path="/register" element={<AuthLayout mode="register"/>}/>
    <Route path="/*" element={localStorage.getItem('vyapaarsetu_session') ? <AppShell/> : <Navigate to="/login" replace/>}/>
  </Routes></BrowserRouter>
}
