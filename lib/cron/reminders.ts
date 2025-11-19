import { getTemplate, sendMessage } from "@/lib/whatsapp";
import type { Appointment } from "@/lib/types";

function formatYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function withinWindow(target: Date, start: Date, end: Date): boolean {
  return target.getTime() >= start.getTime() && target.getTime() < end.getTime();
}

async function fetchAppointmentsByDate(ymd: string): Promise<Appointment[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/appointments?date=${ymd}`, { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Erro ao buscar agendamentos');
    return data as Appointment[];
  } catch (e) {
    // Fallback: tentar caminho relativo no ambiente do servidor
    const res = await fetch(`/api/appointments?date=${ymd}`, { cache: 'no-store' });
    const data = await res.json();
    return data as Appointment[];
  }
}

type ClientInfo = { id: string; nome: string; telefone: string } | null;

async function fetchClientInfo(clientId: string): Promise<ClientInfo> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/clients`, { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) return null;
    const match = (data as any[]).find((c) => c.id === clientId);
    if (!match) return null;
    return { id: match.id, nome: match.nome, telefone: match.telefone };
  } catch {
    return null;
  }
}

export async function runReminderTick(): Promise<{
  sent_24h: number;
  sent_2h: number;
  sent_followup: number;
}> {
  const now = new Date();
  const windowMs = 5 * 60 * 1000; // 5 minutos
  const startWindow = new Date(now.getTime());
  const endWindow = new Date(now.getTime() + windowMs);

  // 24h antes
  const date24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const day24h = formatYMD(date24h);
  const appointments24h = await fetchAppointmentsByDate(day24h);
  let sent24 = 0;
  for (const appt of appointments24h) {
    if (appt.status !== 'scheduled') continue;
    if (appt.lembrete_24h_enviado) continue;
    const apptDate = new Date(appt.data_hora);
    if (!withinWindow(apptDate, new Date(date24h.getTime()), new Date(date24h.getTime() + windowMs))) continue;
    const client = await fetchClientInfo(appt.client_id);
    if (!client || !client.telefone) continue;
    const template = getTemplate('lembrete_24h' as any);
    const hora = apptDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    await sendMessage(
      client.telefone.startsWith('55') ? client.telefone : `55${client.telefone}`,
      template,
      { Cliente: client.nome, Hora: hora, Serviço: appt.servico },
      'lembrete_24h' as any,
      { client_id: client.id, client_name: client.nome, appointment_id: appt.id }
    );
    // Marca flag via PATCH
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/appointments/${appt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lembrete_24h_enviado: true }),
      });
    } catch {}
    sent24++;
  }

  // 2h antes
  const date2h = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const day2h = formatYMD(date2h);
  const appointments2h = await fetchAppointmentsByDate(day2h);
  let sent2 = 0;
  for (const appt of appointments2h) {
    if (appt.status !== 'scheduled') continue;
    if (appt.lembrete_2h_enviado) continue;
    const apptDate = new Date(appt.data_hora);
    if (!withinWindow(apptDate, new Date(date2h.getTime()), new Date(date2h.getTime() + windowMs))) continue;
    const client = await fetchClientInfo(appt.client_id);
    if (!client || !client.telefone) continue;
    const template = getTemplate('lembrete_2h' as any);
    await sendMessage(
      client.telefone.startsWith('55') ? client.telefone : `55${client.telefone}`,
      template,
      { Cliente: client.nome, Serviço: appt.servico },
      'lembrete_2h' as any,
      { client_id: client.id, client_name: client.nome, appointment_id: appt.id }
    );
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/appointments/${appt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lembrete_2h_enviado: true }),
      });
    } catch {}
    sent2++;
  }

  // Follow-up 1 dia após COMPLETED
  const date1dAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const day1dAgo = formatYMD(date1dAgo);
  const appointments1dAgo = await fetchAppointmentsByDate(day1dAgo);
  let sentFU = 0;
  for (const appt of appointments1dAgo) {
    if (appt.status !== 'completed') continue;
    const apptDate = new Date(appt.data_hora);
    // janela: entre 24h e 24h+5min depois do atendimento
    const targetStart = new Date(apptDate.getTime() + 24 * 60 * 60 * 1000);
    const targetEnd = new Date(targetStart.getTime() + windowMs);
    if (!withinWindow(now, targetStart, targetEnd)) continue;
    const client = await fetchClientInfo(appt.client_id);
    if (!client || !client.telefone) continue;
    const template = getTemplate('followup_1d' as any) || getTemplate('follow_up' as any);
    await sendMessage(
      client.telefone.startsWith('55') ? client.telefone : `55${client.telefone}`,
      template,
      { Cliente: client.nome },
      'follow_up' as any,
      { client_id: client.id, client_name: client.nome, appointment_id: appt.id }
    );
    sentFU++;
  }

  return { sent_24h: sent24, sent_2h: sent2, sent_followup: sentFU };
}