# Bot de Discord 565 — Especificación Completa

## 1. Identidad del bot
- Nombre sugerido: **LicenseHub 565** (coherente con tu convención de nombres: AI WORLD DISTRIBUTOR 565, SweetPiki Game Studio 565, Enterprise RAG-AI Support Bot 565).
- Prefijo de comandos: `/` (slash commands nativos de Discord — obligatorio hoy en día, los comandos con prefijo de texto están deprecados en la práctica).
- Permisos mínimos requeridos al invitar el bot: `Manage Roles`, `Send Messages`, `Use Slash Commands`, `Embed Links`, `Read Message History`.

## 2. Comandos para usuarios finales (clientes del desarrollador)

| Comando | Descripción |
|---|---|
| `/planes` | Muestra embed con los planes disponibles, precios y beneficios. |
| `/comprar [plan]` | Genera un link de checkout de PayPal único (expira en 15 minutos) para ese plan. |
| `/micuenta` | Muestra el plan activo del usuario, fecha de expiración/renovación y su clave de licencia (enmascarada, ej. `565A-••••-••••-9F2C`). |
| `/activar [clave]` | Permite activar manualmente una clave (útil si la compraron fuera de Discord, ej. en la web o en Payhip). |
| `/renovar` | Genera un link de renovación anticipada. |
| `/cancelar` | Inicia el flujo de cancelación de suscripción (ver `09-REEMBOLSOS-Y-POLITICAS.md`). |
| `/soporte` | Abre un ticket privado (hilo privado) con el equipo de soporte del desarrollador. |

## 3. Comandos de administrador (el equipo del desarrollador, NO el dueño de LicenseHub)

| Comando | Descripción |
|---|---|
| `/admin ver-cliente [usuario]` | Ver historial completo de pagos/licencias de un usuario. |
| `/admin otorgar [usuario] [plan] [duración]` | Otorga un plan manualmente (ej. cortesía, influencer, beta tester) sin pasar por PayPal. |
| `/admin revocar [usuario]` | Revoca una licencia inmediatamente (fraude, abuso, chargeback). |
| `/admin extender [usuario] [días]` | Extiende la licencia de un usuario (compensación por caída del servicio, etc.). |
| `/admin estadisticas` | Muestra ingresos del mes, número de suscriptores activos, tasa de cancelación (churn). |
| `/admin config-paypal` | Flujo guiado (por DM, nunca en el canal público) para configurar/rotar el Client ID y Client Secret de PayPal. |
| `/admin exportar` | Exporta un CSV con todas las transacciones (para su contabilidad). |

## 4. Comandos exclusivos del Owner (tú, dueño de LicenseHub 565 — igual que ya haces en AI WORLD DISTRIBUTOR y el bot programador)

| Comando | Descripción |
|---|---|
| `/owner tenants` | Lista todos los desarrollad­ores (tenants) activos en la plataforma. |
| `/owner suspender-tenant [id]` | Suspende a un tenant que viole términos de servicio o tenga pagos atrasados a ti. |
| `/owner broadcast` | Envía un anuncio a todos los servidores donde el Bot 565 está instalado (ej. "mantenimiento programado"). |
| `/owner metricas-globales` | Ingresos totales de la plataforma, MRR (ingreso recurrente mensual), tenants activos vs. cancelados. |
| `/owner feature-flag` | Activa/desactiva funciones experimentales por tenant (rollout gradual de nuevas versiones). |

## 5. Lógica interna crítica

### 5.1 Verificación de licencia al unirse al servidor
Cuando un usuario que ya tenía una licencia activa se une (o se reconecta tras caerse Discord), el bot debe:
1. Consultar la API (`GET /tenants/{id}/licenses/by-discord-id/{userId}`).
2. Si la licencia está activa → reasignar el rol premium automáticamente (evita que usuarios pierdan su rol por errores de sincronía).
3. Si la licencia expiró mientras estaba desconectado → quitar el rol y mandar un DM recordando renovar.

### 5.2 Verificación periódica (cron interno)
Cada 15 minutos, el bot corre un job que:
- Revisa licencias próximas a expirar en las próximas 72 horas → envía recordatorio por DM.
- Revisa licencias ya expiradas y aún con rol activo (por si falló el webhook) → corrige el rol.
Esto es la **red de seguridad** contra fallos de webhook (ver `08-MANEJO-DE-ERRORES.md`, sección de "desincronización de estado").

### 5.3 Anti-abuso
- Un usuario no puede generar más de 1 link de checkout activo al mismo tiempo para el mismo plan (evita spam de links).
- Las claves de licencia nunca se muestran completas en canales públicos; el bot detecta si alguien pega una clave en un canal público y la elimina automáticamente, avisando por DM (protección contra que alguien comparta su clave sin querer y se la roben).

## 6. Mensajes y embeds (tono y marca)
- Todos los embeds usan el color de marca (sugerido: morado `#6C5CE7` o el color que ya uses en tus otros bots 565 para mantener identidad visual consistente).
- Footer de todos los embeds: `LicenseHub 565 · Powered by [nombre del servidor del desarrollador]`.
- Mensajes de error siempre en tono claro y accionable, nunca un stacktrace crudo (ver catálogo de errores en `08-MANEJO-DE-ERRORES.md`).
