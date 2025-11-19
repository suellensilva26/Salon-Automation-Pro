export type SalonStatus = 'active' | 'trial' | 'expired'
export type SubscriptionPlan = 'starter' | 'pro' | 'enterprise'
export type StaffRole = 'admin' | 'receptionist' | 'employee'
export type AppointmentStatus = 'scheduled' | 'confirmed_whatsapp' | 'completed' | 'no_show' | 'cancelled'
export type MessageType = 'confirmacao' | 'lembrete_24h' | 'lembrete_2h' | 'follow_up' | 'manual'
export type MessageStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed'

export interface AuthSalon {
  id: string
  nome_salao: string
  email: string
  password_hash: string
  telefone: string
  status: SalonStatus
  subscription_plan: SubscriptionPlan
  subscription_active: boolean
  whatsapp_token: string | null
  google_calendar_token: string | null
  stripe_customer_id: string | null
  created_at: string
  updated_at: string
}

export interface Staff {
  id: string
  salon_id: string
  nome: string
  email: string
  role: StaffRole
  password_hash: string
  active: boolean
  created_at: string
}

export interface Client {
  id: string
  salon_id: string
  nome: string
  telefone: string
  email: string | null
  tipo_servico: string | null
  data_primeira_visita: string | null
  ultima_visita: string | null
  total_gasto: string
  total_agendamentos: number
  agendamentos_completados: number
  agendamentos_faltou: number
  criado_em: string
}

export interface Appointment {
  id: string
  salon_id: string
  client_id: string
  staff_id: string
  data_hora: string
  servico: string
  duracao_minutos: number
  valor: string
  status: AppointmentStatus
  confirmado_whatsapp: boolean
  confirmado_em: string | null
  lembrete_24h_enviado: boolean
  lembrete_2h_enviado: boolean
  sinal_pago: boolean
  sinal_valor: string | null
  observacoes: string | null
  criado_em: string
}

export interface DailyAnalytics {
  id: string
  salon_id: string
  data: string
  total_agendamentos: number
  confirmados: number
  nao_compareceu: number
  cancelados: number
  receita: string
  ticket_medio: string
  taxa_confirmacao: string
  taxa_nao_comparecimento: string
  criado_em: string
}