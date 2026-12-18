import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { createLinkCode, hashLinkCode, LINK_CODE_TTL_MINUTES } from './discord';

export const getDiscordLink = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('discord_links').select('guild_id,linked_at').eq('owner_id', context.userId).maybeSingle();
  if (error) throw new Error('No pudimos comprobar el vínculo con Discord. Intenta de nuevo.');
  return { linked: Boolean(data?.guild_id), linkedAt: data?.linked_at ?? null };
});

export const createDiscordLinkCode = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const code = createLinkCode();
  const values = { code_hash: await hashLinkCode(code), code_expires_at: new Date(Date.now() + LINK_CODE_TTL_MINUTES * 60_000).toISOString() };
  const failure = 'No pudimos generar el código. Intenta de nuevo.';
  const { data: updated, error: updateError } = await context.supabase.from('discord_links').update(values).eq('owner_id', context.userId).select('id');
  if (updateError) throw new Error(failure);
  if (!updated?.length) {
    const { error } = await context.supabase.from('discord_links').insert({ owner_id: context.userId, ...values });
    if (error) throw new Error(failure);
  }
  return { code, expiresAt: values.code_expires_at };
});

export const removeDiscordLink = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { error } = await context.supabase.from('discord_links').delete().eq('owner_id', context.userId);
  if (error) throw new Error('No pudimos quitar el vínculo. Intenta de nuevo.');
  return { ok: true };
});
