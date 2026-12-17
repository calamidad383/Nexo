import { describe, expect, it } from 'vitest';
import { planSchema, profileSchema } from '@/lib/licensehub';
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
