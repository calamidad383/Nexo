import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { planSchema } from './licensehub';
export const listPlans = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('plans').select('id,name,price_cents,currency,duration_days,active,created_at').order('created_at', { ascending: false }).limit(100);
  if (error) throw new Error('No pudimos cargar tus planes. Intenta de nuevo.');
  return data;
});
export const createPlan = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(planSchema).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from('plans').insert({ owner_id: context.userId, name: data.name, price_cents: data.price, currency: data.currency, duration_days: data.duration_days });
  if (error) throw new Error('No pudimos guardar el plan. Intenta de nuevo.');
  return { ok: true };
});
export const updatePlan = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.uuid(), active: z.boolean() })).handler(async ({ data, context }) => {
  const { data: rows, error } = await context.supabase.from('plans').update({ active: data.active }).eq('id', data.id).select('id');
  if (error || !rows?.length) throw new Error('No pudimos actualizar este plan.');
  return { ok: true };
});
