# Arquitectura Técnica — LicenseHub 565

## 1. Componentes del sistema

### 1.1 Aplicación cliente (desktop + móvil)
- **Framework recomendado**: Tauri 2.0 (Rust + web frontend) para Windows, macOS y Linux desde un solo código base. Capacitor (misma capa web) para empaquetar la versión Android/iOS.
- **Frontend**: React + TypeScript + TailwindCSS. Un único código de UI reutilizado en los cinco sistemas operativos (ahorra meses de trabajo duplicado).
- **Comunicación**: la app NUNCA habla directo con PayPal ni guarda credenciales sensibles en texto plano localmente; todo pasa por el Servidor Central vía HTTPS + autenticación con token JWT.
- **Almacenamiento local**: solo cache no sensible (preferencias de UI, último proyecto abierto). Las claves de PayPal se cifran con AES-256 antes de guardarse, y la clave de cifrado vive en el keychain nativo de cada sistema operativo (Keychain en macOS, Credential Manager en Windows, Secret Service en Linux, Keystore en Android, Keychain en iOS).

### 1.2 Servidor Central (el "cerebro")
- **Backend**: Node.js (TypeScript) con Express/Fastify, o alternativamente Python con FastAPI. Se recomienda Node.js por consistencia con el frontend (un solo lenguaje, más fácil de mantener solo).
- **Base de datos**: PostgreSQL (relacional, ideal para licencias/pagos donde la integridad referencial importa). Redis como caché para sesiones y rate limiting.
- **Responsabilidades**:
  - API REST para la Aplicación y para el Bot de Discord.
  - Recepción y verificación de webhooks de PayPal.
  - Generación y validación de claves de licencia.
  - Lógica de expiración, renovación y reembolsos.
  - Panel de auditoría (logs de cada transacción, cada clave emitida, cada rol asignado).
- **Hosting sugerido**: Railway, Render o un VPS (Hetzner/DigitalOcean) con Docker Compose. Empezar barato (~$10-20/mes) y escalar cuando haya tracción.

### 1.3 Bot de Discord 565
- **Librería**: discord.js (Node.js) — coherente con el stack del Servidor Central, permite compartir tipos/modelos TypeScript entre bot y backend.
- **Despliegue**: un proceso del bot por cada servidor de cliente, o un bot multi-tenant (un solo proceso que gestiona múltiples servidores, cada uno con su configuración). Para empezar: **multi-tenant** es más barato de operar y más fácil de mantener (un solo bot en el GitHub, un solo deploy).
- **Comunicación con el Servidor Central**: el bot consulta la API REST para verificar licencias, y además escucha un canal de eventos (WebSocket o cola Redis Pub/Sub) para reaccionar en tiempo real cuando el Servidor Central confirma un pago o un reembolso, sin tener que esperar al próximo "polling".

## 2. Diagrama de flujo de datos completo

```
 Usuario final en Discord
        │ (compra premium)
        ▼
 Bot 565 muestra botón "Comprar" → abre link de checkout
        │
        ▼
 PayPal Checkout (Client ID del desarrollador)
        │ (pago aprobado)
        ▼
 PayPal envía Webhook → Servidor Central (/webhooks/paypal)
        │
        ├─► Verifica firma del webhook (Client Secret)
        ├─► Crea registro de transacción en Postgres
        ├─► Genera clave de licencia única (UUID + checksum)
        ├─► Publica evento "licencia.activada" en Redis Pub/Sub
        ▼
 Bot 565 (suscrito al canal del servidor correspondiente)
        │
        ├─► Asigna rol premium al usuario
        ├─► Envía DM con la clave y resumen del plan
        └─► Registra el log local del servidor
```

## 3. Multi-tenancy (clave para que esto escale a MUCHOS clientes)

Cada desarrollador que usa LicenseHub 565 es un **"tenant"**. Un tenant tiene:
- Su propio token de bot de Discord (el bot del desarrollador — NO el bot 565 central, a menos que use el bot 565 directamente como su bot).
- Sus propias credenciales de PayPal (Client ID + Client Secret) — nunca compartidas entre tenants.
- Sus propios planes, precios y reglas de negocio.
- Aislamiento total de datos: un tenant jamás puede ver las licencias, clientes o pagos de otro tenant (separación por `tenant_id` en cada tabla, más políticas de Row Level Security en PostgreSQL como segunda capa de seguridad).

## 4. Opciones de integración del bot con el cliente

Dos modelos posibles (se puede ofrecer ambos como planes distintos):

**Modelo A — "Bot administrado"**: el desarrollador usa directamente una instancia del Bot 565 en su servidor (más fácil, menos control, buen punto de entrada / plan gratuito).

**Modelo B — "SDK para tu propio bot"**: el desarrollador instala un paquete npm (`licensehub-565-sdk`) dentro de SU PROPIO bot existente, y con 5-10 líneas de código obtiene las funciones de validación de licencia, asignación de rol y consulta de plan. Esto es lo que de verdad engancha a desarrolladores avanzados (como tú mismo con tus otros bots) porque no tienen que migrar nada, solo "enchufan" el sistema de pagos a lo que ya tienen.

## 5. Escalabilidad y límites conocidos desde el día uno

- Rate limiting en la API: 100 requests/minuto por tenant (ajustable por plan).
- El Bot 565 multi-tenant tiene un límite práctico de sharding de Discord.js cuando supere ~2,500 servidores conectados simultáneamente — documentado desde ya para no sorprenderse en el futuro (ver `11-ROADMAP-FUTURO.md`, Fase 4: sharding).
- Los webhooks de PayPal se procesan de forma idempotente (un mismo evento no puede activar dos licencias, usando el `webhook_event_id` de PayPal como clave única en la base de datos) — esto es CRÍTICO para no generar bugs de doble cobro o doble activación.
