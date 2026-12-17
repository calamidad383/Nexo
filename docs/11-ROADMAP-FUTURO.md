# Roadmap — LicenseHub 565

## Fase 0 — Validación (semanas 1-3)
- Construir el Bot 565 básico + Servidor Central mínimo (solo lo necesario para: crear un plan, generar un link de PayPal, activar una licencia, asignar un rol).
- Probarlo primero contigo mismo: conectar AI WORLD DISTRIBUTOR, el bot programador o el RAG bot a LicenseHub 565 en modo "dogfooding".
- Sin app todavía — toda la configuración se hace a mano o con comandos de owner en Discord, para validar que el flujo de pago-licencia-rol funciona sin bugs ANTES de invertir en una interfaz bonita.

## Fase 1 — MVP de la Aplicación (semanas 4-8)
- Versión desktop (Windows primero, que es donde probablemente está tu público inicial) con Tauri.
- Pantallas: onboarding, dashboard básico, gestión de planes, conexión de PayPal.
- Lanzamiento cerrado a 5-10 desarrolladores beta (reclutados en tu propio servidor de Discord).

## Fase 2 — Multiplataforma completa (semanas 9-14)
- Build para macOS y Linux (mismo código Tauri, solo configurar los targets en GitHub Actions).
- Versión Android con Capacitor.
- Versión iOS (requiere cuenta de Apple Developer — evaluar si hay demanda suficiente antes de pagar los $99/año).

## Fase 3 — Funciones avanzadas (mes 4-6)
- SDK npm para que desarrolladores avanzados integren LicenseHub directamente en su propio bot (Modelo B, ver `01-ARQUITECTURA-TECNICA.md`).
- Reportes financieros exportables (CSV, PDF) para que los tenants lleven su contabilidad.
- Soporte para más de un método de pago (Stripe como alternativa a PayPal, para tenants fuera de países donde PayPal es poco práctico).
- Cupones de descuento y promociones.

## Fase 4 — Escala (mes 6+)
- Sharding del Bot 565 cuando supere ~2,500 servidores conectados (límite técnico de Discord.js documentado desde `01-ARQUITECTURA-TECNICA.md`).
- Panel de "Marketplace" — tenants pueden listar su bot/servidor dentro del ecosistema LicenseHub para ganar visibilidad cruzada.
- Server Subscriptions nativas de Discord como canal de monetización adicional para tu propio servidor (capa opcional mencionada en `03-SERVIDOR-DISCORD-565.md`).
- Soporte multi-idioma en la app y en los embeds del bot (inglés como segundo idioma, para abrir el mercado más allá de hispanohablantes).

## Fase 5 — Posibles expansiones (largo plazo, no comprometerse aún)
- Versión "white-label": un tenant Enterprise puede poner su propia marca en la app que usan SUS clientes (no solo el bot).
- Integración con otras plataformas de comunidad además de Discord (Telegram, como ya tienes experiencia con el Enterprise RAG-AI Support Bot).
- Analítica predictiva de churn (predecir qué clientes están por cancelar antes de que lo hagan, basado en patrones de uso).

## Qué NO hacer todavía (para no dispersar esfuerzo)
- No construir soporte multi-idioma en Fase 0-2 — primero validar con tu audiencia real.
- No construir la versión iOS hasta confirmar que hay demanda de desarrolladores que la pedirían (es la más cara de mantener: cuenta Apple, revisión de App Store, hardware Mac para firmar builds).
- No prometer "marketplace" ni "white-label" a clientes tempranos — son features de fase avanzada, no builds del MVP.
