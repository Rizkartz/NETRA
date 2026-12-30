import { useEffect, useState } from 'react'
import { Bot, Send, Sparkles, Check, X, Clock, ShieldCheck } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

type Proposal = { id: string; title: string; summary: string; payload: { target_amount?: number; recommended_daily_saving?: number; assumptions?: string[] }; status: string; created_at: string }
type Message = { role: 'user' | 'assistant'; text: string }
const money = (n?: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0))

export function FinancialCoach() {
 const [input, setInput] = useState('Bantu saya menganalisis keuangan dan menyusun rencana untuk mencapai target Rp850.000.')
 const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: 'Halo! Saya NETRA. Saya bisa membaca transaksi Anda, menghitung pendapatan bersih, dan menyiapkan rencana keuangan untuk Anda tinjau. Saya tidak akan menerapkan perubahan tanpa persetujuan Anda.' }])
 const [proposals, setProposals] = useState<Proposal[]>([])
 const [busy, setBusy] = useState(false)
 const [notice, setNotice] = useState('')
 const loadProposals = async () => { if (!supabase) return; const { data } = await supabase.from('agent_proposals').select('*').order('created_at', { ascending: false }).limit(10); setProposals((data || []) as Proposal[]) }
 useEffect(() => { void loadProposals() }, [])
 const send = async () => {
  if (!supabase || !input.trim() || busy) return
  const text = input.trim(); setInput(''); setMessages(m => [...m, { role: 'user', text }]); setBusy(true); setNotice('')
  const { data, error } = await supabase.functions.invoke('netra-agent', { body: { message: text } })
  setBusy(false)
  if (error || data?.error) setMessages(m => [...m, { role: 'assistant', text: `Belum berhasil menjalankan agent: ${data?.error || error?.message}. Pastikan migration dan Edge Function sudah di-deploy serta Gemini secret sudah diatur.` }])
  else setMessages(m => [...m, { role: 'assistant', text: data.reply }])
  await loadProposals()
 }
 const decide = async (id: string, decision: 'approve' | 'reject') => {
  if (!supabase) return
  const { data, error } = await supabase.functions.invoke('netra-approval', { body: { proposal_id: id, decision } })
  setNotice(error || data?.error ? (data?.error || error?.message) : data.message)
  await loadProposals()
 }
 return <div className="page-content">
  <section className="welcome-row"><div><div className="welcome-kicker">YOUR FINANCIAL COMPANION</div><h2>NETRA Financial Coach <span>✦</span></h2><p>Ask questions, explore your numbers, and review plans before applying them.</p></div></section>
  {!isSupabaseConfigured && <div className="panel" style={{ marginBottom: 16 }}>Connect Supabase first by configuring <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.</div>}
  <div className="content-grid" style={{ alignItems: 'start' }}>
   <section className="panel" style={{ minHeight: 520 }}>
    <div className="panel-heading"><div className="insight-title"><span className="sparkle-icon"><Bot size={18}/></span><div><h3>Talk to NETRA</h3><p>Gemini-powered agent · Supabase tools</p></div></div><span className="ai-label">AI AGENT</span></div>
    <div style={{ display: 'grid', gap: 12, padding: '18px 0', minHeight: 330, alignContent: 'start' }}>{messages.map((m,i)=><div key={i} style={{ justifySelf: m.role === 'user' ? 'end' : 'start', maxWidth: '88%', padding: 14, borderRadius: 14, background: m.role === 'user' ? 'var(--accent-soft)' : 'var(--surface-muted)' }}><small style={{ display: 'block', opacity: .65, marginBottom: 5 }}>{m.role === 'user' ? 'YOU' : 'NETRA AI'}</small><span style={{ whiteSpace: 'pre-wrap' }}>{m.text}</span></div>)}{busy && <div style={{ opacity: .65 }}>NETRA sedang memeriksa data dan menjalankan tools…</div>}</div>
    <div style={{ display: 'flex', gap: 8 }}><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') void send() }} placeholder="Ask NETRA about your finances…" style={{ flex: 1, minWidth: 0 }} disabled={busy}/><button className="button button-primary" onClick={()=>void send()} disabled={busy || !input.trim()}><Send size={16}/> Send</button></div>
    <p className="chart-footnote">NETRA uses your saved transactions. AI-generated plans are estimates, not guaranteed earnings.</p>
   </section>
   <section className="panel">
    <div className="panel-heading"><div><h3><ShieldCheck size={17} style={{ verticalAlign: 'middle', marginRight: 7 }}/>Approval center</h3><p>Nothing is applied without your decision.</p></div></div>
    {notice && <p role="status" style={{ padding: 10, background: 'var(--surface-muted)', borderRadius: 8 }}>{notice}</p>}
    {!proposals.length && <div style={{ padding: '28px 4px', textAlign: 'center', opacity: .7 }}><Sparkles size={22}/><p>No proposals yet.</p><small>Ask NETRA to prepare a financial plan.</small></div>}
    <div style={{ display: 'grid', gap: 12 }}>{proposals.map(p=><article key={p.id} style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><strong>{p.title}</strong><span className="ai-label">{p.status.toUpperCase()}</span></div><p style={{ fontSize: 13 }}>{p.summary}</p><div style={{ fontSize: 13, display: 'grid', gap: 5 }}><span>Target: <b>{money(p.payload?.target_amount)}</b></span><span>Suggested daily saving: <b>{money(p.payload?.recommended_daily_saving)}</b></span></div>{p.payload?.assumptions?.length ? <ul style={{ fontSize: 12, paddingLeft: 18 }}>{p.payload.assumptions.map((a,i)=><li key={i}>{a}</li>)}</ul> : null}{p.status === 'pending' ? <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button className="button button-primary" onClick={()=>void decide(p.id,'approve')}><Check size={15}/> Approve</button><button className="button" onClick={()=>void decide(p.id,'reject')}><X size={15}/> Reject</button></div> : <small style={{ opacity: .65 }}><Clock size={12} style={{ verticalAlign: 'middle' }}/> Reviewed · {new Date(p.created_at).toLocaleString('id-ID')}</small>}</article>)}</div>
   </section>
  </div>
 </div>
}
