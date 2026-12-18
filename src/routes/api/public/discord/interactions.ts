import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { canManageGuild, discordApp, formatPlansMessage, hashLinkCode, isFreshTimestamp, verifyDiscordSignature } from '@/lib/discord';

const interactionSchema = z.object({
  type: z.number(),
  guild_id: z.string().optional(),
  member: z.object({ permissions: z.string().optional() }).optional(),
  data: z.object({
    name: z.string(),
    options: z.array(z.object({
      name: z.string(),
      options: z.array(z.object({ name: z.string(), value: z.union([z.string(), z.number(), z.boolean()]) })).optional(),
    })).optional(),
  }).optional(),
});

function reply(content: string, ephemeral = true) {
  return Response.json({ type: 4, data: { content, flags: ephemeral ? 64 : 0, allowed_mentions: { parse: [] } } });
}

export const Route = createFileRoute('/api/public/discord/interactions')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Discord signs the raw body; nothing is parsed or read from the database before this check passes.
        const body = await request.text();
        const timestamp = request.headers.get('x-signature-timestamp') ?? '';
        const signature = request.headers.get('x-signature-ed25519') ?? '';
        const authentic = isFreshTimestamp(timestamp, Date.now()) && await verifyDiscordSignature({ publicKey: discordApp.publicKey, signature, timestamp, body });
        if (!authentic) return new Response('Firma no válida', { status: 401 });

        let json: unknown;
        try { json = JSON.parse(body); } catch { return new Response('Solicitud no válida', { status: 400 }); }
        const parsed = interactionSchema.safeParse(json);
        if (!parsed.success) return new Response('Solicitud no válida', { status: 400 });
        const interaction = parsed.data;
        if (interaction.type === 1) return Response.json({ type: 1 });
        if (interaction.type !== 2 || !interaction.data) return reply('Esta acción no está disponible.');
        if (interaction.data.name !== 'licensehub') return reply('Este comando pertenece a otra función de NEXO y no está disponible desde LicenseHub.');

        const guildId = interaction.guild_id;
        if (!guildId) return reply('Usa este comando dentro de un servidor.');
        const subcommand = interaction.data.options?.[0];
        const { supabaseAdmin } = await import('@/integrations/supabase/client.server');

        if (subcommand?.name === 'vincular') {
          if (!canManageGuild(interaction.member?.permissions)) return reply('Solo quien puede gestionar este servidor puede vincularlo.');
          const code = subcommand.options?.find(option => option.name === 'codigo')?.value;
          if (typeof code !== 'string' || !code.trim()) return reply('Escribe el código que generaste en LicenseHub.');
          const now = new Date().toISOString();
          const { data: link, error: findError } = await supabaseAdmin.from('discord_links').select('id').eq('code_hash', await hashLinkCode(code)).gt('code_expires_at', now).maybeSingle();
          if (findError) { console.error('discord link lookup failed', findError.message); return reply('No pudimos comprobar el código. Intenta de nuevo.'); }
          if (!link) return reply('El código no es válido o ya caducó. Genera uno nuevo en LicenseHub.');
          // The code is spent in the same update, so it cannot link a second server.
          const { error } = await supabaseAdmin.from('discord_links').update({ guild_id: guildId, linked_at: now, code_expires_at: now }).eq('id', link.id);
          if (error?.code === '23505') return reply('Este servidor ya está vinculado a otra cuenta de LicenseHub.');
          if (error) { console.error('discord link update failed', error.message); return reply('No pudimos vincular el servidor. Intenta de nuevo.'); }
          return reply('Servidor vinculado con tu cuenta de LicenseHub. Ya puedes usar `/licensehub planes`.');
        }

        const { data: link, error: linkError } = await supabaseAdmin.from('discord_links').select('owner_id').eq('guild_id', guildId).maybeSingle();
        if (linkError) { console.error('discord link read failed', linkError.message); return reply('No pudimos consultar LicenseHub. Intenta de nuevo.'); }
        if (subcommand?.name === 'estado') return reply(link ? 'Este servidor está vinculado a LicenseHub 565. Los cobros todavía no están activos.' : 'Este servidor todavía no está vinculado a LicenseHub.');
        if (subcommand?.name === 'planes') {
          if (!link) return reply('Este servidor todavía no está vinculado a LicenseHub.');
          const { data: plans, error } = await supabaseAdmin.from('plans').select('name,price_cents,currency,duration_days').eq('owner_id', link.owner_id).eq('active', true).order('price_cents', { ascending: true }).limit(10);
          if (error) { console.error('discord plans read failed', error.message); return reply('No pudimos cargar los planes. Intenta de nuevo.'); }
          return reply(formatPlansMessage(plans), false);
        }
        return reply('Esta acción no está disponible.');
      },
    },
  },
});
