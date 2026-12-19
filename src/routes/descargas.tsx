import { createFileRoute } from '@tanstack/react-router';
import { Monitor, Smartphone, Laptop, ArrowUpRight, Github, Download } from 'lucide-react';
import { Shell, PageTitle } from '@/components/licensehub/shell';
import { meta, releaseUrl, downloadUrl } from '@/lib/licensehub';

export const Route = createFileRoute('/descargas')({ head: () => ({ meta: meta('Descargas', 'Descarga Nexora desde GitHub para Android, Windows, macOS y Linux.') }), component: Downloads });

const platforms = [
  { name: 'Android', format: '.apk', icon: Smartphone, desc: 'Instalación directa, sin tienda. Android te pedirá permitir la instalación desde tu navegador.', files: [{ label: 'Descargar APK', file: 'Nexora-android.apk' }] },
  { name: 'Windows', format: '.zip', icon: Monitor, desc: 'Descomprime y abre Nexora.exe. Windows mostrará un aviso de editor desconocido: «Más información» → «Ejecutar de todas formas».', files: [{ label: 'Descargar para Windows', file: 'Nexora-windows-x64.zip' }] },
  { name: 'macOS', format: '.zip', icon: Laptop, desc: 'Descomprime y abre Nexora. Si macOS dice que está dañada, ejecuta una vez en Terminal: xattr -cr Nexora.app', files: [{ label: 'Apple Silicon (M1 o posterior)', file: 'Nexora-macos-apple-silicon.zip' }, { label: 'Intel', file: 'Nexora-macos-intel.zip' }] },
  { name: 'Linux', format: '.tar.gz', icon: Monitor, desc: 'Descomprime y ejecuta el archivo Nexora de la carpeta.', files: [{ label: 'Descargar para Linux', file: 'Nexora-linux-x64.tar.gz' }] },
  { name: 'iPhone y iPad', format: 'No disponible', icon: Smartphone, desc: 'Apple no permite instalar una aplicación descargada de GitHub: exige firmarla con una cuenta Apple Developer. Mientras tanto, usa Nexora desde el navegador.', files: [] },
];

function Downloads() {
  return <Shell><PageTitle eyebrow="DONDE TÚ TRABAJAS" title="Un ecosistema. Tus dispositivos." description="Todas las descargas de Nexora se publican en GitHub, sin tiendas." action={<a className="button" href={releaseUrl} target="_blank" rel="noreferrer"><Github size={17}/> Ver en GitHub <ArrowUpRight size={16}/></a>}/>
    <div className="download-grid">{platforms.map(({ name, format, icon: Icon, desc, files }) => <article className="panel download-card" key={name}><span className="download-icon"><Icon size={30}/></span><h2>{name}</h2><span className="tag">{format}</span><p>{desc}</p>{files.length ? <div className="button-row">{files.map(({ label, file }) => <a key={file} className="button" href={downloadUrl(file)}><Download size={16}/> {label}</a>)}</div> : <span className="status neutral">No disponible</span>}</article>)}</div>
    <div className="notice"><Monitor size={22}/><div><strong>Aplicaciones sin firma de editor</strong><p>Los archivos se compilan automáticamente en GitHub a partir del código del repositorio Nexo. No están firmados por Apple ni Microsoft, por eso el sistema muestra un aviso la primera vez. La aplicación de escritorio inicia sesión con correo y contraseña.</p></div></div>
  </Shell>;
}
