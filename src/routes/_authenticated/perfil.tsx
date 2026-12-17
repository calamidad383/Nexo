import { createFileRoute, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Building2, CircleCheck, Link2, LockKeyhole, Save, UserRound } from 'lucide-react';
import { PageTitle, Shell } from '@/components/licensehub/shell';
import { getProfile, saveProfile } from '@/lib/profiles.functions';
import { meta, profileSchema } from '@/lib/licensehub';

const profileOptions = () => queryOptions({ queryKey: ['profile'], queryFn: () => getProfile(), retry: false });

export const Route = createFileRoute('/_authenticated/perfil')({
  loader: ({ context }) => context.queryClient.ensureQueryData(profileOptions()),
  head: () => ({ meta: meta('Mi perfil', 'Gestiona tu nombre, organización, descripción y enlaces privados en LicenseHub 565.') }),
  component: Profile,
  errorComponent: ProfileError,
  notFoundComponent: () => <Shell><p>No encontramos esta página.</p></Shell>,
});

function ProfileError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <Shell><h1>No pudimos cargar tu perfil</h1><p>{error instanceof Error ? error.message : 'Intenta otra vez.'}</p><button className="button" onClick={() => { void router.invalidate(); reset(); }}>Reintentar</button></Shell>;
}

function Profile() {
  const { data: profile } = useSuspenseQuery(profileOptions());
  const queryClient = useQueryClient();
  const save = useServerFn(saveProfile);
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: saved => {
      queryClient.setQueryData(['profile'], saved);
      setError('');
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      display_name: String(form.get('display_name') ?? ''),
      organization: String(form.get('organization') ?? ''),
      bio: String(form.get('bio') ?? ''),
      discord_username: String(form.get('discord_username') ?? ''),
      website_url: String(form.get('website_url') ?? ''),
      github_url: String(form.get('github_url') ?? ''),
    };
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisa los campos.');
      return;
    }
    setError('');
    mutation.mutate({ data: parsed.data });
  }

  const values = profile ?? { display_name: '', organization: '', bio: '', discord_username: '', website_url: '', github_url: '' };
  return <Shell>
    <PageTitle eyebrow="TU IDENTIDAD" title="Mi perfil" description="La información de tu espacio de trabajo, guardada solo para tu cuenta." action={<span className="status good"><LockKeyhole size={12}/> Privado</span>}/>
    <div className="notice"><LockKeyhole size={22}/><div><strong>Tú controlas esta información</strong><p>Ningún otro usuario puede leer ni modificar este perfil. Los enlaces son opcionales y no conectan automáticamente tus cuentas.</p></div></div>
    <div className="profile-layout">
      <section className="panel">
        <div className="panel-heading"><div><h2><UserRound size={20}/> Información personal</h2><p>Completa solo lo que quieras conservar.</p></div></div>
        <form className="profile-form" onSubmit={submit} onChange={() => { if (mutation.isSuccess) mutation.reset(); }}>
          <label>Nombre visible<input name="display_name" required maxLength={80} defaultValue={values.display_name} autoComplete="name" placeholder="Tu nombre o alias"/></label>
          <label>Organización<input name="organization" maxLength={100} defaultValue={values.organization} autoComplete="organization" placeholder="Tu proyecto o comunidad"/></label>
          <label>Descripción<textarea name="bio" rows={5} maxLength={500} defaultValue={values.bio} placeholder="Qué construyes y qué quieres conseguir con LicenseHub"/></label>
          <label>Usuario de Discord<input name="discord_username" maxLength={80} defaultValue={values.discord_username} autoComplete="off" placeholder="Tu usuario, sin contraseña ni token"/></label>
          <div className="form-row">
            <label>Sitio web <span className="optional">Opcional</span><input name="website_url" type="url" maxLength={2048} defaultValue={values.website_url} autoComplete="url" placeholder="https://tusitio.com"/></label>
            <label>Perfil de GitHub <span className="optional">Opcional</span><input name="github_url" type="url" maxLength={2048} defaultValue={values.github_url} autoComplete="url" placeholder="https://github.com/tuusuario"/></label>
          </div>
          {(error || mutation.error) && <p className="form-error" role="alert">{error || mutation.error?.message}</p>}
          {mutation.isSuccess && <p className="form-success" role="status"><CircleCheck size={16}/> Perfil guardado correctamente.</p>}
          <button className="button primary" disabled={mutation.isPending}>{mutation.isPending ? 'Guardando…' : <><Save size={17}/> Guardar cambios</>}</button>
        </form>
      </section>
      <aside className="panel profile-preview" aria-label="Resumen del perfil">
        <span className="profile-avatar">{values.display_name.trim().charAt(0).toUpperCase() || 'T'}</span>
        <h2>{values.display_name || 'Tu nombre visible'}</h2>
        <p>{values.organization || 'Tu proyecto o comunidad'}</p>
        <div className="profile-preview-details">
          <span><Building2 size={17}/> Espacio personal</span>
          <span><Link2 size={17}/> Enlaces opcionales</span>
          <span><LockKeyhole size={17}/> Solo visible para ti</span>
        </div>
        <p className="panel-note">Nunca escribas aquí contraseñas, tokens de bots ni claves privadas.</p>
      </aside>
    </div>
  </Shell>;
}
