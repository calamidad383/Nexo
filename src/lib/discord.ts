import { money } from './licensehub';

// Public identifiers of the Discord application; neither value is a secret.
export const discordApp = {
  id: '1553129631287218236',
  publicKey: '5333ac4ec8dac92f09b7efdda6cd08de542155f0fca33593c5ddfd4a1cf6e0d7',
} as const;

export const LINK_CODE_TTL_MINUTES = 15;
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

/** True only when Discord signed exactly this timestamp and body with the application's key. */
export async function verifyDiscordSignature(input: { publicKey: string; signature: string; timestamp: string; body: string }): Promise<boolean> {
  const key = hexToBytes(input.publicKey);
  const signature = hexToBytes(input.signature);
  if (!key || !signature || !input.timestamp) return false;
  try {
    const cryptoKey = await crypto.subtle.importKey('raw', key, { name: 'Ed25519' }, false, ['verify']);
    return await crypto.subtle.verify({ name: 'Ed25519' }, cryptoKey, signature, new TextEncoder().encode(input.timestamp + input.body));
  } catch {
    return false;
  }
}

/** Rejects replays: the signed timestamp must be within five minutes of now. */
export function isFreshTimestamp(timestamp: string, nowMs: number, toleranceSeconds = 300): boolean {
  if (!/^\d+$/.test(timestamp)) return false;
  return Math.abs(nowMs / 1000 - Number(timestamp)) <= toleranceSeconds;
}

export function canManageGuild(permissions: string | undefined): boolean {
  if (!permissions || !/^\d+$/.test(permissions)) return false;
  const bits = BigInt(permissions);
  return (bits & ADMINISTRATOR) === ADMINISTRATOR || (bits & MANAGE_GUILD) === MANAGE_GUILD;
}

export function createLinkCode(): string {
  const random = crypto.getRandomValues(new Uint8Array(8));
  const chars = Array.from(random, value => CODE_ALPHABET[value % CODE_ALPHABET.length] ?? 'A');
  return `${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`;
}

export function normalizeLinkCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export async function hashLinkCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalizeLinkCode(code)));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function formatPlansMessage(plans: { name: string; price_cents: number; currency: string; duration_days: number }[]): string {
  if (plans.length === 0) return 'Este servidor todavía no tiene planes preparados.';
  const lines = plans.slice(0, 10).map(plan => `• **${plan.name}** — ${money(plan.price_cents, plan.currency)} · ${plan.duration_days} días`);
  return `**Planes de este servidor**\n${lines.join('\n')}\n\nLos cobros todavía no están activos.`.slice(0, 1900);
}

// One command with subcommands, so it never collides with the other commands NEXO already has.
export const licensehubCommand = {
  name: 'licensehub',
  description: 'Planes y vínculo de este servidor con LicenseHub 565',
  type: 1,
  options: [
    { type: 1, name: 'planes', description: 'Muestra los planes preparados para este servidor' },
    { type: 1, name: 'estado', description: 'Indica si este servidor está vinculado a LicenseHub' },
    { type: 1, name: 'vincular', description: 'Vincula este servidor con tu cuenta de LicenseHub', options: [{ type: 3, name: 'codigo', description: 'Código generado en la aplicación', required: true }] },
  ],
} as const;
