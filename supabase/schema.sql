-- Supabase Dashboard > SQL Editor mein poora paste karke "Run" karein (sirf ek baar).

create table if not exists public.app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- RLS on aur koi policy nahi: public/anon key se koi data nahi padh sakta.
alter table public.app_state enable row level security;
revoke all on public.app_state from anon, authenticated;
grant select, insert, update on public.app_state to service_role;

-- Voice messages ke liye private bucket.
insert into storage.buckets (id, name, public)
values ('chat-voice', 'chat-voice', false)
on conflict (id) do nothing;
