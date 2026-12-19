import { z } from 'zod';
export const planSchema = z.object({
  name: z.string().trim().min(1, 'Escribe un nombre.').max(80),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Usa un precio positivo con hasta dos decimales.').transform(v => Math.round(Number(v) * 100)).pipe(z.number().int().min(0).max(100000000)),
  currency: z.enum(['USD', 'EUR', 'DOP']),
  duration_days: z.coerce.number().int().min(1).max(3650),
});
const optionalHttpUrl = z.string().trim().max(2048).refine(value => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}, 'Usa un enlace completo que empiece por https:// o http://.');
export const profileSchema = z.object({
  display_name: z.string().trim().min(1, 'Escribe tu nombre visible.').max(80),
  organization: z.string().trim().max(100),
  bio: z.string().trim().max(500),
  discord_username: z.string().trim().max(80),
  website_url: optionalHttpUrl,
  github_url: optionalHttpUrl,
});
export function money(cents: number, currency = 'USD') { return new Intl.NumberFormat('es', { style: 'currency', currency }).format(cents / 100); }
export const releaseUrl = 'https://github.com/calamidad383/Nexo/releases/latest';
export const downloadUrl = (file: string) => `https://github.com/calamidad383/Nexo/releases/latest/download/${file}`;
export const meta = (title: string, description: string) => [{ title: `${title} · Nexora` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} · Nexora` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }];
