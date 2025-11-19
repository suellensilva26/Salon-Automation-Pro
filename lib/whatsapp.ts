import { NextResponse } from "next/server";

type TemplateVariables = Record<string, string | number | Date | undefined>;

export type WhatsAppTemplateType =
  | "confirmacao"
  | "lembrete_24h"
  | "lembrete_2h"
  | "followup_1d"
  | "reengagement_14d";

export type WhatsAppConfig = {
  connected: boolean;
  token?: string;
  phone_number_id?: string; // Cloud API phone number id
  phone_number?: string; // E.164 number e.g. 55XXXXXXXXXX
  templates: Record<WhatsAppTemplateType, string>;
};

export type MessageStatus = "queued" | "sent" | "delivered" | "read" | "failed";

export type MessageLogEntry = {
  id: string;
  client_id?: string | number;
  client_name?: string;
  phone?: string;
  tipo: WhatsAppTemplateType;
  appointment_id?: string | number;
  text: string;
  status: MessageStatus;
  sent_at?: string;
  error?: string;
  retries?: number;
  response?: "SIM" | "NAO" | null;
};

type Store = {
  config: WhatsAppConfig;
  messagesLog: MessageLogEntry[];
};

declare global {
  // eslint-disable-next-line no-var
  var __whatsappStore: Store | undefined;
}

function defaultTemplates(): Record<WhatsAppTemplateType, string> {
  return {
    confirmacao:
      "Oi [Cliente]! 👋 Sua [Serviço] está confirmada para [Data] às [Hora]. Confirme digitando SIM ou clique: [Link]. Dúvidas? Me chama!",
    lembrete_24h:
      "Oi [Cliente]! 😊 Lembrando que amanhã às [Hora] você tem [Serviço] comigo. Confirma que você vai? SIM / NÃO",
    lembrete_2h:
      "Oi [Cliente]! ⏰ Você tem [Serviço] em 2 HORAS! Tá saindo de casa? Lembre-se da hora!",
    followup_1d:
      "Oi [Cliente]! 🎉 Como foi? Ficou lindinha? Me manda foto! Já quer agendar a próxima?",
    reengagement_14d:
      "Oi [Cliente]! 👋 Saudade sua aqui no salão! Vem se arrumar? [Link para agendar]",
  };
}

function initStore(): Store {
  if (!global.__whatsappStore) {
    const token = process.env.WHATSAPP_TOKEN;
    const phone_number_id = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const phone_number = process.env.WHATSAPP_TEST_RECIPIENT;
    global.__whatsappStore = {
      config: {
        connected: !!token,
        token,
        phone_number_id,
        phone_number,
        templates: defaultTemplates(),
      },
      messagesLog: [],
    };
  }
  return global.__whatsappStore!;
}

export function getConfig(): WhatsAppConfig {
  return initStore().config;
}

export function setConfig(update: Partial<WhatsAppConfig>): WhatsAppConfig {
  const store = initStore();
  store.config = { ...store.config, ...update };
  return store.config;
}

export function getMessagesLog(): MessageLogEntry[] {
  return initStore().messagesLog;
}

export function addMessageLog(entry: MessageLogEntry): void {
  const store = initStore();
  store.messagesLog.unshift(entry); // newest first
}

export function updateMessageLog(id: string, patch: Partial<MessageLogEntry>): void {
  const store = initStore();
  const idx = store.messagesLog.findIndex((m) => m.id === id);
  if (idx >= 0) {
    store.messagesLog[idx] = { ...store.messagesLog[idx], ...patch };
  }
}

export function parseTemplate(template: string, variables: TemplateVariables): string {
  let text = template;
  Object.entries(variables).forEach(([key, value]) => {
    const v = value instanceof Date ? value.toLocaleString() : String(value ?? "");
    const token = new RegExp("\\[" + key + "\\]", "g");
    text = text.replace(token, v);
  });
  return text;
}

export function validateToken(): { valid: boolean; reason?: string } {
  const { token, phone_number_id } = getConfig();
  if (!token) return { valid: false, reason: "Token ausente" };
  if (!phone_number_id) return { valid: false, reason: "Phone Number ID ausente" };
  return { valid: true };
}

function isDevStub(): boolean {
  const { token } = getConfig();
  return !token || process.env.NODE_ENV !== "production";
}

function randomId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function sendMessage(
  clientPhone: string,
  template: string,
  variables: TemplateVariables,
  tipo: WhatsAppTemplateType,
  meta: { client_id?: string | number; client_name?: string; appointment_id?: string | number } = {}
): Promise<{ status: MessageStatus; message_id: string; sent_at: string; text: string }>
{
  const config = getConfig();
  const text = parseTemplate(template, variables);
  const id = randomId();
  const sent_at = new Date().toISOString();

  // Log queued
  addMessageLog({
    id,
    client_id: meta.client_id,
    client_name: meta.client_name,
    phone: clientPhone,
    tipo,
    appointment_id: meta.appointment_id,
    text,
    status: "queued",
    sent_at,
    retries: 0,
    response: null,
  });

  if (isDevStub()) {
    // Simula envio bem-sucedido em dev ou sem token
    updateMessageLog(id, { status: "sent" });
    return { status: "sent", message_id: id, sent_at, text };
  }

  const url = `https://graph.instagram.com/v18.0/${config.phone_number_id}/messages`;
  const body = {
    messaging_product: "whatsapp",
    to: clientPhone,
    type: "text",
    text: { body: text },
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.token}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      updateMessageLog(id, { status: "failed", error: JSON.stringify(data).slice(0, 500) });
      return { status: "failed", message_id: id, sent_at, text };
    }
    updateMessageLog(id, { status: "sent" });
    return { status: "sent", message_id: id, sent_at, text };
  } catch (e: any) {
    updateMessageLog(id, { status: "failed", error: String(e) });
    return { status: "failed", message_id: id, sent_at, text };
  }
}

export async function retryFailedMessages(): Promise<{ retried: number }> {
  const log = getMessagesLog();
  let retried = 0;
  for (const entry of log) {
    if (entry.status === "failed" && (entry.retries ?? 0) < 3 && entry.phone) {
      const config = getConfig();
      const template = config.templates[entry.tipo];
      const result = await sendMessage(
        entry.phone,
        template,
        {},
        entry.tipo,
        { client_id: entry.client_id, client_name: entry.client_name, appointment_id: entry.appointment_id }
      );
      updateMessageLog(entry.id, { retries: (entry.retries ?? 0) + 1, status: result.status });
      retried++;
    }
  }
  return { retried };
}

export function getTemplate(tipo: WhatsAppTemplateType): string {
  const cfg = getConfig();
  return cfg.templates[tipo];
}

export function setTemplate(tipo: WhatsAppTemplateType, template: string) {
  const cfg = getConfig();
  setConfig({ templates: { ...cfg.templates, [tipo]: template } });
}