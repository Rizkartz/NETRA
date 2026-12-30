import { createClient } from 'npm:@supabase/supabase-js@2'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
Deno.serve(async req => {
 if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
 if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
 const auth = req.headers.get('Authorization') || ''
 if (!auth.startsWith('Bearer ')) return json({ error: 'Authentication required' }, 401)
 const url = Deno.env.get('SUPABASE_URL')!
 const publishableKeys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}')
 const anon = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY') || publishableKeys.default
 if (!anon) return json({ error: 'Supabase publishable key is not available in Edge Function environment' }, 500)
 const db = createClient(url, anon, { global: { headers: { Authorization: auth } } })
 const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default
 const admin = serviceKey ? createClient(url, serviceKey) : null
 const { data: { user }, error: authError } = await db.auth.getUser()
 if (authError || !user) return json({ error: 'Invalid session' }, 401)
 try {
  const { proposal_id, decision } = await req.json()
  if (typeof proposal_id !== 'string' || !['approve','reject'].includes(decision)) return json({ error: 'proposal_id and decision (approve/reject) are required' }, 400)
  const { data: proposal, error } = await db.from('agent_proposals').select('id,status').eq('id', proposal_id).eq('user_id', user.id).single()
  if (error || !proposal) return json({ error: 'Proposal not found' }, 404)
  if (proposal.status !== 'pending') return json({ error: 'Proposal has already been reviewed' }, 409)
  const status = decision === 'approve' ? 'approved' : 'rejected'
  if (!admin) return json({ error: 'Supabase server secret key is not configured' }, 500)
  const { data, error: updateError } = await admin.from('agent_proposals').update({ status, reviewed_at: new Date().toISOString() }).eq('id', proposal_id).eq('user_id', user.id).eq('status', 'pending').select('id,status,reviewed_at').single()
  if (updateError || !data) return json({ error: updateError?.message || 'Could not update proposal' }, 409)
  return json({ proposal: data, message: decision === 'approve' ? 'Proposal approved. It is ready for a separately implemented apply step.' : 'Proposal rejected. No changes were made.' })
 } catch (e) { return json({ error: e instanceof Error ? e.message : 'Unexpected approval error' }, 500) }
})
