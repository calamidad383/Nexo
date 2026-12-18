import { describe, expect, it } from 'vitest';
import { planSchema, profileSchema } from '@/lib/licensehub';
import { canManageGuild, createLinkCode, hashLinkCode, isFreshTimestamp, verifyDiscordSignature } from '@/lib/discord';
describe('Planes', () => {
 it('guarda un precio de dos decimales en centavos sin truncar', () => { expect(planSchema.parse({ name:'Premium', price:'12.34', currency:'USD', duration_days:30 }).price).toBe(1234); });
 it('no permite un precio negativo ni fracciones de centavo', () => { for (const price of ['-5','1.999']) expect(planSchema.safeParse({ name:'Premium', price, currency:'USD', duration_days:30 }).success).toBe(false); });
 it('exige una duración de al menos un día', () => { expect(planSchema.safeParse({ name:'Premium', price:'0', currency:'USD', duration_days:0 }).success).toBe(false); expect(planSchema.safeParse({ name:'Premium', price:'0', currency:'USD', duration_days:1 }).success).toBe(true); });
});
describe('Perfiles', () => {
 const valid = { display_name:'  Creador  ', organization:'Nexo', bio:'Comunidad privada', discord_username:'creador', website_url:'', github_url:'https://github.com/calamidad383' };
 it('recorta el nombre y acepta enlaces web opcionales', () => { const result = profileSchema.parse(valid); expect(result.display_name).toBe('Creador'); expect(result.website_url).toBe(''); });
 it('rechaza enlaces que no usan HTTP o HTTPS', () => { expect(profileSchema.safeParse({ ...valid, github_url:'javascript:alert(1)' }).success).toBe(false); expect(profileSchema.safeParse({ ...valid, github_url:'github.com/calamidad383' }).success).toBe(false); });
 it('exige un nombre y limita la descripción a 500 caracteres', () => { expect(profileSchema.safeParse({ ...valid, display_name:' ' }).success).toBe(false); expect(profileSchema.safeParse({ ...valid, bio:'x'.repeat(501) }).success).toBe(false); });
});
describe('Discord', () => {
 const hex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0')).join('');
 it('acepta solo mensajes firmados por Discord y rechaza cuerpos alterados', async () => {
  const pair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']) as CryptoKeyPair;
  const publicKey = hex(await crypto.subtle.exportKey('raw', pair.publicKey));
  const timestamp = '1700000000'; const body = '{"type":1}';
  const signature = hex(await crypto.subtle.sign({ name: 'Ed25519' }, pair.privateKey, new TextEncoder().encode(timestamp + body)));
  expect(await verifyDiscordSignature({ publicKey, signature, timestamp, body })).toBe(true);
  expect(await verifyDiscordSignature({ publicKey, signature, timestamp, body: '{"type":2}' })).toBe(false);
  expect(await verifyDiscordSignature({ publicKey, signature: '', timestamp, body })).toBe(false);
 });
 it('rechaza mensajes con más de cinco minutos de antigüedad', () => { const now = 1_700_000_000_000; expect(isFreshTimestamp('1700000000', now)).toBe(true); expect(isFreshTimestamp('1699999699', now)).toBe(false); expect(isFreshTimestamp('abc', now)).toBe(false); });
 it('solo permite vincular a quien gestiona el servidor', () => { expect(canManageGuild('32')).toBe(true); expect(canManageGuild('8')).toBe(true); expect(canManageGuild('2048')).toBe(false); expect(canManageGuild(undefined)).toBe(false); });
 it('reconoce el código de vinculación sin importar guiones ni mayúsculas', async () => { const code = createLinkCode(); expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/); expect(await hashLinkCode(code.toLowerCase().replace('-', ' '))).toBe(await hashLinkCode(code)); expect(await hashLinkCode('AAAA-AAAA')).not.toBe(await hashLinkCode('AAAA-AAAB')); });
});
