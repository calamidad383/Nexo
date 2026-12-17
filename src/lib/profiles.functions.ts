import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileSchema } from './licensehub';

const profileFields = 'id,display_name,organization,bio,discord_username,website_url,github_url,created_at,updated_at';

export const getProfile = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('profiles').select(profileFields).eq('id', context.userId).maybeSingle();
  if (error) throw new Error('No pudimos cargar tu perfil. Intenta de nuevo.');
  return data;
});

export const saveProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(profileSchema).handler(async ({ data, context }) => {
  const { data: profile, error } = await context.supabase.from('profiles').upsert({
    id: context.userId,
    ...data,
    updated_at: new Date().toISOString(),
  }).select(profileFields).single();
  if (error) throw new Error('No pudimos guardar tu perfil. Intenta de nuevo.');
  return profile;
});
