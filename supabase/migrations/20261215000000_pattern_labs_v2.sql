-- Pattern Labs AI v2 — registro OPCIONAL de compras y embudo.
-- El sitio funciona sin esto: el acceso de pago se verifica contra Stripe.
-- Aplicar en un proyecto de Supabase y poner SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY en Vercel.

create table if not exists public.purchases (
  session_id   text primary key,
  status       text not null check (status in ('paid','pending','refunded','failed')),
  plan         text not null,
  amount       integer,
  currency     text,
  country      text,
  livemode     boolean not null default false,
  utm_source   text,
  utm_medium   text,
  utm_campaign text,
  utm_content  text,
  ref          text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.funnel_events (
  id        bigint generated always as identity primary key,
  at        timestamptz not null default now(),
  event     text not null,
  mode      text,
  locale    text,
  country   text,
  source    text,
  campaign  text,
  content   text,
  ref       text,
  visit     text
);

create index if not exists funnel_events_at_idx on public.funnel_events (at desc);
create index if not exists funnel_events_event_idx on public.funnel_events (event, at desc);

-- Solo el servidor (service role) lee y escribe. Sin políticas = sin acceso para anon/authenticated.
alter table public.purchases enable row level security;
alter table public.funnel_events enable row level security;

-- Tablero diario: visitas con intención → subidas → wraps → pagos → compartidos, por país y fuente.
create or replace view public.funnel_daily
with (security_invoker = true) as
select
  date_trunc('day', at)::date                                   as day,
  coalesce(country, '??')                                       as country,
  coalesce(source, 'directo')                                   as source,
  count(*) filter (where event = 'landing_cta')                 as cta_clicks,
  count(*) filter (where event = 'file_selected')               as files,
  count(*) filter (where event = 'parse_ok')                    as parsed,
  count(*) filter (where event = 'demo_ready')                  as wraps,
  count(*) filter (where event = 'paywall_view')                as paywall_views,
  count(*) filter (where event = 'checkout_click')              as checkout_clicks,
  count(*) filter (where event = 'purchase')                    as purchases,
  count(*) filter (where event = 'share')                       as shares
from public.funnel_events
group by 1, 2, 3
order by 1 desc, 4 desc;
