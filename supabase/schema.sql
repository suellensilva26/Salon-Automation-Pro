-- Salon Automation Pro - Supabase schema (Parte 1)

-- Enums
create type salon_status as enum ('active', 'trial', 'expired');
create type subscription_plan as enum ('starter', 'pro', 'enterprise');
create type staff_role as enum ('admin', 'receptionist', 'employee');
create type appointment_status as enum ('scheduled', 'confirmed_whatsapp', 'completed', 'no_show', 'cancelled');
create type message_type as enum ('confirmacao', 'lembrete_24h', 'lembrete_2h', 'follow_up', 'manual');
create type message_status as enum ('pending', 'sent', 'delivered', 'read', 'failed');

-- auth_salons
create table if not exists auth_salons (
  id uuid primary key,
  nome_salao varchar(255) not null,
  email varchar(255) not null unique,
  password_hash varchar(255) not null,
  telefone varchar(20) not null,
  endereco text,
  website text,
  logo_url text,
  horarios_json jsonb,
  dias_fechados_json jsonb,
  tempo_padrao_agendamento int,
  status salon_status not null default 'trial',
  subscription_plan subscription_plan not null default 'starter',
  subscription_active boolean not null default false,
  subscription_status text,
  subscription_renewal_date date,
  whatsapp_token text,
  whatsapp_phone_number_id text,
  google_calendar_token text,
  google_calendar_email text,
  google_calendar_id text,
  google_calendar_connected boolean default false,
  google_calendar_auto_sync boolean default false,
  stripe_customer_id varchar(255),
  payment_method_mask text,
  two_factor_enabled boolean default false,
  two_factor_backup_codes jsonb,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- staff
create table if not exists staff (
  id uuid primary key,
  salon_id uuid not null references auth_salons(id) on delete cascade,
  nome varchar(255) not null,
  email varchar(255) not null,
  role staff_role not null default 'employee',
  password_hash varchar(255),
  active boolean not null default true,
  created_at timestamp with time zone not null default now(),
  unique (salon_id, email)
);

-- clients
create table if not exists clients (
  id uuid primary key,
  salon_id uuid not null references auth_salons(id) on delete cascade,
  nome varchar(255) not null,
  telefone varchar(20) not null,
  email varchar(255),
  tipo_servico varchar(100),
  data_primeira_visita date,
  ultima_visita date,
  total_gasto numeric(10,2) not null default 0,
  total_agendamentos int not null default 0,
  agendamentos_completados int not null default 0,
  agendamentos_faltou int not null default 0,
  deleted_at timestamp with time zone,
  criado_em timestamp with time zone not null default now()
);

-- Client profiles (VIP flag and status override)
create table if not exists client_profiles (
  client_id uuid primary key references clients(id) on delete cascade,
  salon_id uuid not null references auth_salons(id) on delete cascade,
  vip boolean not null default false,
  status_override varchar(20), -- 'regular' | 'em_risco' | 'vip'
  updated_at timestamp with time zone not null default now()
);

-- Client notes (auto-saved notes)
create table if not exists client_notes (
  id uuid primary key,
  client_id uuid not null references clients(id) on delete cascade,
  salon_id uuid not null references auth_salons(id) on delete cascade,
  notes text,
  updated_at timestamp with time zone not null default now()
);

-- appointments
create table if not exists appointments (
  id uuid primary key,
  salon_id uuid not null references auth_salons(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  staff_id uuid not null references staff(id) on delete set null,
  data_hora timestamp with time zone not null,
  servico varchar(100) not null,
  duracao_minutos int not null,
  valor numeric(10,2) not null default 0,
  status appointment_status not null default 'scheduled',
  confirmado_whatsapp boolean not null default false,
  confirmado_em timestamp with time zone,
  lembrete_24h_enviado boolean not null default false,
  lembrete_2h_enviado boolean not null default false,
  sinal_pago boolean not null default false,
  sinal_valor numeric(10,2),
  observacoes text,
  criado_em timestamp with time zone not null default now()
);

-- messages_log
create table if not exists messages_log (
  id uuid primary key,
  salon_id uuid not null references auth_salons(id) on delete cascade,
  appointment_id uuid references appointments(id) on delete cascade,
  client_id uuid references clients(id) on delete cascade,
  tipo message_type not null,
  texto text not null,
  status message_status not null default 'pending',
  sent_at timestamp with time zone
);

-- daily_analytics
create table if not exists daily_analytics (
  id uuid primary key,
  salon_id uuid not null references auth_salons(id) on delete cascade,
  data date not null,
  total_agendamentos int not null default 0,
  confirmados int not null default 0,
  nao_compareceu int not null default 0,
  cancelados int not null default 0,
  receita numeric(10,2) not null default 0,
  ticket_medio numeric(10,2) not null default 0,
  taxa_confirmacao numeric(5,2) not null default 0,
  taxa_nao_comparecimento numeric(5,2) not null default 0,
  criado_em timestamp with time zone not null default now(),
  unique (salon_id, data)
);

-- NextAuth core tables (Supabase Adapter)
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text unique,
  email_verified timestamp with time zone,
  image text
);

create table if not exists accounts (
  id bigserial primary key,
  user_id uuid not null references users(id) on delete cascade,
  type text not null,
  provider text not null,
  provider_account_id text not null,
  refresh_token text,
  access_token text,
  expires_at bigint,
  token_type text,
  scope text,
  id_token text,
  session_state text,
  unique (provider, provider_account_id)
);

create table if not exists sessions (
  id bigserial primary key,
  session_token text unique not null,
  user_id uuid not null references users(id) on delete cascade,
  expires timestamp with time zone not null
);

create table if not exists verification_tokens (
  identifier text not null,
  token text not null,
  expires timestamp with time zone not null,
  primary key (identifier, token)
);