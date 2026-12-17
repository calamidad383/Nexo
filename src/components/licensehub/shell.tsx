import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { LayoutDashboard, Bot, KeyRound, CreditCard, Download, BookOpen, ArrowUpRight, LogOut, Menu, X, Layers, Github, UserRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
const items = [
  { to: '/', label: 'Vista general', icon: LayoutDashboard }, { to: '/planes', label: 'Planes', icon: Layers }, { to: '/perfil', label: 'Mi perfil', icon: UserRound }, { to: '/licencias', label: 'Licencias y clientes', icon: KeyRound }, { to: '/pagos', label: 'Pagos', icon: CreditCard }, { to: '/discord', label: 'Bot y servidor', icon: Bot }, { to: '/descargas', label: 'Descargas', icon: Download }, { to: '/documentacion', label: 'Documentación', icon: BookOpen },
] as const;
export function Shell({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate(); const queryClient = useQueryClient();
  const path = useRouterState({ select: s => s.location.pathname });
  useEffect(() => { let live = true; void supabase.auth.getUser().then(({ data }) => { if (live) setEmail(data.user?.email ?? null); }); return () => { live = false; }; }, [path]);
  async function logout() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); setEmail(null); await navigate({ to: '/auth', replace: true }); }
  return <div className="app-layout"><button className="mobile-menu" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button>
    <aside className={`sidebar ${open ? 'is-open' : ''}`}><Link to="/" className="brand"><span className="brand-symbol">L<span>H</span></span><span>LicenseHub <small>565</small></span></Link>
      <Link to="/perfil" className="workspace"><span className="workspace-avatar">C</span><div>Calamidad383<small>Espacio de trabajo</small></div><ArrowUpRight size={15}/></Link>
      <p className="nav-label">PLATAFORMA</p><nav aria-label="Navegación principal">{items.map(({to,label,icon: Icon}) => <Link key={to} to={to} className={path === to ? 'nav-item selected' : 'nav-item'} onClick={() => setOpen(false)}><Icon size={18}/>{label}{to === '/discord' && <span className="nav-dot"/>}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="help-box"><span className="tag">PRIMERA VERSIÓN</span><h3>Tu ecosistema, conectado.</h3><p>Una base para monetizar tus bots de Discord.</p><Link to="/documentacion">Ver el proyecto <ArrowUpRight size={15}/></Link></div><a className="repo-link" href="https://github.com/calamidad383/Nexo" target="_blank" rel="noreferrer"><Github size={17}/> Repositorio Nexo <ArrowUpRight size={14}/></a><div className="account"><span className="account-avatar">{email ? email[0]?.toUpperCase() : 'C'}</span><div>{email ?? 'Tu cuenta'}<small>{email ? 'Sesión iniciada' : 'Accede para gestionar planes'}</small></div>{email ? <button aria-label="Cerrar sesión" onClick={logout}><LogOut size={17}/></button> : <Link to="/auth" aria-label="Iniciar sesión"><ArrowUpRight size={17}/></Link>}</div></div>
    </aside><div className="main-area"><header className="topbar"><div><span className="breadcrumb">Plataforma</span><span className="crumb-slash">/</span>{items.find(i => i.to === path)?.label ?? 'Tu cuenta'}</div><span className="top-status"><span/> Versión inicial</span></header><main>{children}</main><footer className="app-footer"><span>LicenseHub 565 · Infraestructura para tus bots</span><span>v0.1 · Sin cobros activos</span></footer></div></div>;
}
export function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) { return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action}</div>; }
export function EmptyState({ title, description, icon: Icon = KeyRound }: { title: string; description: string; icon?: typeof KeyRound }) { return <div className="empty-state"><span><Icon size={25}/></span><h3>{title}</h3><p>{description}</p></div>; }
