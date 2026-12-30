import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const tools = [{ functionDeclarations: [
 { name: 'get_transactions', description: 'Fetch the authenticated driver transactions for a period. Use this before giving financial analysis.', parameters: { type: 'OBJECT', properties: { days: { type: 'INTEGER', description: 'Lookback period, 1 to 90 days' } }, required: ['days'] } },
 { name: 'calculate_net_income', description: 'Calculate total income, operational expenses, personal expenses and net income from recent transactions.', parameters: { type: 'OBJECT', properties: { days: { type: 'INTEGER', description: 'Lookback period, 1 to 90 days' } }, required: ['days'] } },
 { name: 'get_financial_goals', description: 'Fetch the authenticated driver financial goals.', parameters: { type: 'OBJECT', properties: {} } },
 { name: 'create_financial_plan', description: 'Create a proposed plan for the user to review. This only creates a pending proposal; it MUST NOT modify goals or transactions.', parameters: { type: 'OBJECT', properties: { title: { type: 'STRING' }, summary: { type: 'STRING' }, target_amount: { type: 'NUMBER' }, recommended_daily_saving: { type: 'NUMBER' }, assumptions: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['title','summary','target_amount','recommended_daily_saving','assumptions'] } }
]}]

Deno.serve(async (req) => {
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
 const { data: { user }, error: userError } = await db.auth.getUser()
 if (userError || !user) return json({ error: 'Invalid session' }, 401)
 const apiKey = Deno.env.get('GEMINI_API_KEY')
 if (!apiKey) return json({ error: 'GEMINI_API_KEY is not configured in Edge Function secrets' }, 500)
 try {
  const { message } = await req.json()
  if (typeof message !== 'string' || !message.trim() || message.length > 2000) return json({ error: 'Message must be 1–2000 characters' }, 400)
  const contents: any[] = [{ role: 'user', parts: [{ text: message.trim() }] }]
  const system = `You are NETRA, a careful financial companion for Indonesian motorcycle ride-hailing drivers. Currency is IDR (Rupiah). Use tools to fetch real user data before making claims. Distinguish operational costs (fuel, parking, maintenance, data quota) from personal spending. Do not invent platform commissions, demand forecasts, or missing data. Explain assumptions and uncertainty. You may create a pending financial proposal with create_financial_plan, but never claim it has been applied. Only the human can approve it through the separate approval workflow. Never ask for passwords, API keys, or sensitive banking credentials. Keep answers concise and practical.`
  let finalText = ''
  for (let step = 0; step < 6; step++) {
   const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${Deno.env.get('GEMINI_MODEL') || 'gemini-3-flash-preview'}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, tools, toolConfig: { functionCallingConfig: { mode: 'AUTO' } }, generationConfig: { temperature: 0.2 } }) })
   const result = await response.json()
   if (!response.ok) return json({ error: result.error?.message || 'Gemini request failed' }, 502)
   const candidate = result.candidates?.[0]
   const parts = candidate?.content?.parts || []
   const calls = parts.filter((p: any) => p.functionCall)
   finalText = parts.filter((p: any) => p.text).map((p: any) => p.text).join('\n')
   if (!calls.length) break
   contents.push({ role: 'model', parts })
   const functionResponses = []
   for (const part of calls) {
    const { name, args } = part.functionCall
    let output: any
    if (name === 'get_transactions' || name === 'calculate_net_income') {
     const days = Math.max(1, Math.min(90, Number(args.days) || 30))
     const since = new Date(Date.now() - days * 86400000).toISOString()
     const { data, error } = await db.from('transactions').select('type,category,amount,description,occurred_at').eq('user_id', user.id).gte('occurred_at', since).order('occurred_at', { ascending: false }).limit(500)
     if (error) output = { error: error.message }
     else if (name === 'get_transactions') output = { days, count: data.length, transactions: data }
     else {
      const sum = (type: string, categories?: string[]) => data.filter(x => x.type === type && (!categories || categories.includes(x.category))).reduce((s,x) => s + Number(x.amount), 0)
      const income = sum('income'), operational = sum('expense', ['fuel','parking','maintenance','data_quota','other_operational']), expenses = sum('expense'), personal = expenses - operational
      output = { days, income, operational_expenses: operational, personal_expenses: personal, total_expenses: expenses, net_income: income - expenses, transaction_count: data.length }
     }
    } else if (name === 'get_financial_goals') {
     const { data, error } = await db.from('financial_goals').select('id,title,target_amount,current_amount,target_date').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20)
     output = error ? { error: error.message } : { goals: data }
    } else if (name === 'create_financial_plan') {
     const title = String(args.title || '').slice(0,120), summary = String(args.summary || '').slice(0,1200)
     const target = Number(args.target_amount), daily = Number(args.recommended_daily_saving)
     if (!title || !summary || !Number.isFinite(target) || target <= 0 || !Number.isFinite(daily) || daily < 0) output = { error: 'Invalid proposal values' }
     else {
      const payload = { target_amount: target, recommended_daily_saving: daily, assumptions: Array.isArray(args.assumptions) ? args.assumptions.slice(0,8).map(String) : [] }
      if (!admin) { output = { error: 'Supabase server secret key is not configured' }; functionResponses.push({ functionResponse: { name, response: output } }); continue }
      const { data, error } = await admin.from('agent_proposals').insert({ user_id: user.id, title, summary, payload }).select('id,title,summary,payload,status,created_at').single()
      output = error ? { error: error.message } : { proposal: data, note: 'Pending approval only. No financial records or goals have been changed.' }
     }
    } else output = { error: 'Unknown tool' }
    functionResponses.push({ functionResponse: { name, response: output } })
   }
   contents.push({ role: 'user', parts: functionResponses })
  }
  return json({ reply: finalText || 'I could not complete that analysis. Please try again.', user_id: user.id })
 } catch (e) { return json({ error: e instanceof Error ? e.message : 'Unexpected agent error' }, 500) }
})
