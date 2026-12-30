-- NETRA MVP: transactions, goals and human-reviewed AI proposals
create extension if not exists pgcrypto;
create table if not exists public.transactions (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 type text not null check (type in ('income','expense')), category text not null,
 amount numeric(14,2) not null check (amount > 0), description text,
 occurred_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create index if not exists transactions_user_date_idx on public.transactions(user_id, occurred_at desc);
alter table public.transactions enable row level security;
create policy "Users manage own transactions" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.financial_goals (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, target_amount numeric(14,2) not null check (target_amount > 0),
 current_amount numeric(14,2) not null default 0, target_date date, created_at timestamptz not null default now()
);
alter table public.financial_goals enable row level security;
create policy "Users manage own goals" on public.financial_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.agent_proposals (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, summary text not null, payload jsonb not null default '{}'::jsonb,
 status text not null default 'pending' check (status in ('pending','approved','rejected','applied')),
 created_at timestamptz not null default now(), reviewed_at timestamptz, applied_at timestamptz
);
create index if not exists agent_proposals_user_status_idx on public.agent_proposals(user_id,status,created_at desc);
alter table public.agent_proposals enable row level security;
create policy "Users view own proposals" on public.agent_proposals for select using (auth.uid() = user_id);
-- Intentionally no client-side insert/update policy: proposal creation and approval are server-validated.
