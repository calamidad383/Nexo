import { createFileRoute, Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, Bot, CircleCheck, KeyRound, Link2Off, ShieldCheck } from 'lucide-react';
import { PageTitle, Shell } from '@/components/licensehub/shell';
import { createDiscordLinkCode, getDiscordLink, removeDiscordLink } from '@/lib/discord.functions';
import { LINK_CODE_TTL_MINUTES } from '@/lib/discord';
import { meta } from '@/lib/licensehub';

const linkOptions = () => queryOptions({ queryKey: ['discord-link'], queryFn: () => getDiscordLink(), retry: false });

export const Route = createFileRoute('/_authenticated/vinculo')({
  loader: ({ context }) => context.queryClient.ensureQueryData(linkOptions()),
  head: () => ({ meta: meta('Vincular servidor', 'Vincula tu servidor de Discord con tu cuenta de LicenseHub 565 mediante un código temporal.') }),
  component: LinkServer,
  errorComponent: LinkError,
  notFoundComponent: () => <Shell><p>No encontramos esta página.</p></Shell>,
});

function LinkError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <Shell><h1>No pudimos cargar el vínculo</h1><p>{error instanceof Error ? error.message : 'Intenta otra vez.'}</p><button className="button" onClick={() => { void router.invalidate(); reset(); }}>Reintentar</button></Shell>;
}

function LinkServer() {
  const { data: link } = useSuspenseQuery(linkOptions());
  const queryClient = useQueryClient();
  const generate = useServerFn(createDiscordLinkCode);
  const remove = useServerFn(removeDiscordLink);
  const code = useMutation({ mutationFn: () => generate() });
  const unlink = useMutation({ mutationFn: () => remove(), onSuccess: () => { code.reset(); void queryClient.invalidateQueries({ queryKey: ['discord-link'] }); } });
  const linkedDate = link.linkedAt ? new Intl.DateTimeFormat('es', { dateStyle: 'long' }).format(new Date(link.linkedAt)) : null;

  return <Shell>
    <PageTitle eyebrow="TU COMUNIDAD" title="Vincular servidor" description="Une tu servidor de Discord con tu cuenta para que NEXO muestre tus planes." action={<Link className="button" to="/discord"><ArrowLeft size={16}/> Bot y servidor</Link>}/>
    <div className="notice"><ShieldCheck size={22}/><div><strong>El vínculo se confirma dentro de Discord</strong><p>Nadie puede asignarse un servidor desde aquí. Solo queda vinculado cuando alguien que gestiona el servidor escribe tu código en Discord.</p></div></div>
    <div className="overview-grid">
      <section className="panel">
        <div className="panel-heading"><h2><Bot size={20}/> Estado</h2><span className={`status ${link.linked ? 'good' : 'neutral'}`}>{link.linked ? 'Vinculado' : 'Sin vincular'}</span></div>
        {link.linked ? <p className="panel-note"><CircleCheck size={15}/> Tu servidor quedó vinculado{linkedDate ? ` el ${linkedDate}` : ''}. NEXO mostrará allí tus planes activos.</p> : <p className="panel-note">Todavía no hay ningún servidor vinculado a tu cuenta.</p>}
        {code.data ? <div className="link-code" role="status"><span>Tu código</span><strong>{code.data.code}</strong><p>Caduca en {LINK_CODE_TTL_MINUTES} minutos y solo sirve una vez. En Discord escribe: <code>/licensehub vincular codigo:{code.data.code}</code></p></div> : null}
        {(code.error || unlink.error) && <p className="form-error" role="alert">{code.error?.message ?? unlink.error?.message}</p>}
        <div className="button-row"><button className="button primary" disabled={code.isPending} onClick={() => code.mutate()}><KeyRound size={17}/>{code.isPending ? 'Generando…' : code.data ? 'Generar otro código' : 'Generar código'}</button>{link.linked && <button className="button" disabled={unlink.isPending} onClick={() => unlink.mutate()}><Link2Off size={16}/>{unlink.isPending ? 'Quitando…' : 'Quitar vínculo'}</button>}</div>
      </section>
      <section className="panel">
        <div className="panel-heading"><h2>Cómo funciona</h2></div>
        {['Genera un código en esta página.', 'En tu servidor, escribe /licensehub vincular y pega el código.', 'Usa /licensehub planes para mostrar tus planes activos.'].map((step, index) => <div className="simple-row" key={step}><span className="step-number">{`0${index + 1}`}</span>{step}</div>)}
        <p className="panel-note">El comando /licensehub aparecerá en Discord cuando se active la recepción de comandos de NEXO. Los cobros siguen desactivados.</p>
      </section>
    </div>
  </Shell>;
}
