-- RJ Game Store database. Supabase > SQL Editor e puro file paste kore Run korun.

create table public.games (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  category text not null check (char_length(category) between 1 and 30),
  icon text not null check (char_length(icon) < 300000),
  code text not null check (char_length(code) < 3000000),
  created_at timestamptz not null default now()
);

create table public.visits (
  id uuid primary key,
  name text,
  ip text,
  country text,
  city text,
  user_agent text,
  info jsonb,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.games  enable row level security;
alter table public.visits enable row level security;
alter table public.admins enable row level security;

create function public.is_admin() returns boolean
language sql security definer set search_path = '' stable as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create policy "read games"   on public.games for select using (true);
create policy "admin insert" on public.games for insert with check (public.is_admin());
create policy "admin update" on public.games for update using (public.is_admin()) with check (public.is_admin());
create policy "admin delete" on public.games for delete using (public.is_admin());

create policy "admin read visits"   on public.visits for select using (public.is_admin());
create policy "admin delete visits" on public.visits for delete using (public.is_admin());

-- Visitor log: IP server theke neya hoy (browser er pathano IP shudhu backup)
create function public.log_visit(p_id uuid, p_name text, p_ip text, p_country text, p_city text, p_ua text, p_info jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  h json := nullif(current_setting('request.headers', true), '')::json;
  real_ip text := coalesce(h->>'cf-connecting-ip', trim(split_part(h->>'x-forwarded-for', ',', 1)));
begin
  insert into public.visits (id, name, ip, country, city, user_agent, info)
  values (p_id, left(p_name, 30), left(coalesce(nullif(real_ip, ''), p_ip), 60), left(p_country, 60),
          left(p_city, 60), left(p_ua, 500),
          case when char_length(p_info::text) < 2000 then p_info end)
  on conflict (id) do update set name = excluded.name, last_seen = now();
end $$;

grant select on public.games to anon, authenticated;
grant insert, update, delete on public.games to authenticated;
grant select, delete on public.visits to authenticated;
grant execute on function public.log_visit, public.is_admin to anon, authenticated;

-- ===== ADMIN BANANO =====
-- 1) Authentication > Users > Add user (email + password, "Auto Confirm" on)
-- 2) Nicher line e apnar email diye alada kore Run korun:
-- insert into public.admins select id from auth.users where email = 'you@example.com';
