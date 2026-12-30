# NETRA — Your AI Financial Companion

A responsive fintech web app starter for motorcycle ride-hailing drivers to understand income, operational expenses, and financial decisions.

## Current scope

- React + Vite + TypeScript foundation.
- NETRA responsive app shell and light/dark theme.
- Dashboard with illustrative sample data.
- AI Financial Coach powered by a Gemini function-calling agent through Supabase Edge Functions.
- Agent tools for transaction lookup, net-income calculation, financial-goal lookup, and pending financial-plan proposals.
- Human approval/rejection workflow for agent proposals.

Dashboard sample values are illustrative, not live financial records. The agent requires a signed-in Supabase Auth user and populated database records.

## Tech stack

- React 19, Vite 6, TypeScript
- Tailwind CSS 4, React Router, Lucide React
- Supabase JS v2, Supabase Auth, PostgreSQL, Edge Functions
- Gemini API (model selected through the `GEMINI_MODEL` secret)

## Team credential ownership

**NETRA's shared Supabase project and Gemini API key are managed by the designated teammate.** Other developers should not create duplicate production projects or commit credentials.

### Supabase project owner (teammate)

1. Create or select the team's Supabase project.
2. Invite the NETRA developers from the Supabase Dashboard's team/access settings, assigning the least-privileged role that still allows their work. Keep Owner access limited to the person responsible for the project.
3. Share the Project URL and browser-safe publishable/anon key with the team through a private channel. These are used in local `.env.local`; never share a secret/service-role key.
4. Run the SQL migration `supabase/migrations/202612310001_netra_agent.sql` in the project's SQL Editor, or ask a developer with appropriate access to apply it.
5. Add `GEMINI_API_KEY` and `GEMINI_MODEL` in **Edge Functions → Secrets**. Suggested initial model: `gemini-3-flash-preview`, provided the teammate's AI Studio project can access it. Free-tier availability and quota are account/project-specific and may change; verify the actual quota in AI Studio before relying on free usage.
6. Deploy `netra-agent` and `netra-approval`, or grant a teammate the required deployment access.

### Developer local setup

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local` with the values the Supabase project owner shares:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

These browser values are not substitutes for server secrets. Never put `GEMINI_API_KEY`, `service_role`, or Supabase secret keys in `VITE_` variables.

### Gemini API key owner (teammate)

1. Open [Google AI Studio](https://aistudio.google.com/) and select the team's intended Google project.
2. Create an API key and confirm the selected project has access to the chosen model and an available quota.
3. Add the key directly to the Supabase Edge Function Secrets dashboard as `GEMINI_API_KEY`. Do not send it in chat, commit it, or place it in frontend `.env` files.
4. Set `GEMINI_MODEL` to `gemini-3-flash-preview`. If unavailable for that project, select another currently supported model and change this secret only; no frontend code change is needed.

### Edge Function deployment

A developer with Supabase CLI access can link the shared project and deploy functions:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy netra-agent
supabase functions deploy netra-approval
```

Supabase hosted Edge Functions provide project URL and Supabase key environment variables. The code uses the hosted `SUPABASE_SECRET_KEYS` default for privileged proposal writes when available, with legacy `SUPABASE_SERVICE_ROLE_KEY` as a fallback. Do not manually copy the secret key into the frontend. For local Edge Function development, copy `supabase/functions/.env.example` to `supabase/functions/.env`, then fill the local Gemini key and any local Supabase admin key needed by the local stack. This file is ignored by Git.

## Agent tools and approval flow

- `get_transactions`: read the authenticated user's transactions for a bounded period.
- `calculate_net_income`: calculate income, operational expenses, personal expenses, total expenses, and net income from database records.
- `get_financial_goals`: read the user's goals.
- `create_financial_plan`: create a **pending proposal only**. It does not change goals or transactions.
- `netra-approval`: verify the authenticated user owns a pending proposal and record approve/reject.

Approval currently records the human decision only. A separate apply step is required before a proposal can mutate financial records.

## Build and run

```bash
npm run dev
npm run build
npm run preview
```

Use Node.js 20.19+ or 22.12+ and npm 10+.

## Current limitations / next work

- AI Coach requires Supabase Auth; login/register UI still needs to be completed.
- Transactions and financial goals need CRUD screens and real data before the agent can analyze them.
- Operational categories currently include `fuel`, `parking`, `maintenance`, `data_quota`, and `other_operational`; other expense categories are treated as personal.
- Approval does not yet apply a plan. Implement a separately authorized, audited, idempotent apply step before enabling financial mutations.
- Restrict Edge Function CORS to the deployed frontend domain before production.
- Run an end-to-end test with the team's real Supabase project and Gemini key; local compilation alone does not verify deployed credentials, quota, or RLS behavior.

## License and acknowledgments

Project-specific license: to be decided by the team before public release. Retain the respective license notices for all open-source dependencies.
