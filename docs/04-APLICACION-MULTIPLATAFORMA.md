# Aplicación Multiplataforma — LicenseHub 565

## 1. Plataformas y método de build

| Plataforma | Tecnología de empaquetado | Salida |
|---|---|---|
| Windows | Tauri | `.exe` / `.msi` |
| macOS | Tauri | `.dmg` / `.app` |
| Linux | Tauri | `.AppImage` / `.deb` |
| Android | Capacitor | `.apk` / `.aab` |
| iOS | Capacitor | `.ipa` (requiere cuenta de Apple Developer, $99/año) |

Todas comparten el mismo código de interfaz (React + TypeScript), así que una pantalla nueva se construye UNA vez y se compila para los cinco sistemas automáticamente vía GitHub Actions (ver `13-CI-CD-GITHUB.md`).

## 2. Pantallas principales (flujo de un desarrollador nuevo)

### 2.1 Onboarding
1. **Pantalla de bienvenida** → crear cuenta / iniciar sesión (email + contraseña, o login con Discord OAuth2 — recomendado, ya que todo su negocio vive en Discord).
2. **Conectar tu bot** → pega el token de su bot de Discord (se valida al instante con una llamada a la API de Discord `GET /users/@me` usando ese token, para confirmar que es válido antes de guardarlo cifrado).
3. **Conectar PayPal** → pantalla dedicada donde pega su **PayPal Client ID** y **PayPal Client Secret** (ver `05-INTEGRACION-PAYPAL.md` para el detalle exacto de cómo se obtienen y qué apariencia tiene esta pantalla).
4. **Crear tu primer plan** → nombre, precio, duración (mensual/anual/vitalicio), beneficios (rol a asignar, canales desbloqueados).
5. **Invitar el bot a tu servidor** → botón que abre el link de invitación OAuth2 de Discord con los permisos exactos necesarios.

### 2.2 Dashboard principal
- Tarjetas de resumen: Ingresos del mes, Suscriptores activos, Nuevas suscripciones (7 días), Tasa de cancelación (churn).
- Gráfico de ingresos en el tiempo (línea, últimos 30/90/365 días).
- Lista de "Actividad reciente" (últimas transacciones, activaciones, cancelaciones, reembolsos) en tiempo real.

### 2.3 Gestión de planes
- CRUD de planes (crear, editar, pausar, eliminar).
- Vista previa de cómo se ve el embed `/planes` en Discord antes de publicarlo.

### 2.4 Clientes
- Tabla con todos los clientes finales: usuario de Discord, plan, estado (activo/vencido/cancelado/reembolsado), fecha de próximo cobro.
- Acciones rápidas: otorgar cortesía, revocar, extender, ver historial completo de pagos de ese cliente.

### 2.5 Pagos y PayPal
- Historial completo de transacciones con filtros (fecha, estado, plan).
- Botón de reembolso manual (dispara la API de reembolsos de PayPal y revoca la licencia automáticamente — ver `09-REEMBOLSOS-Y-POLITICAS.md`).
- Estado de conexión con PayPal (verde = credenciales válidas, rojo = token expirado o revocado, con botón de "reconectar").

### 2.6 Configuración del bot
- Editor de mensajes de bienvenida/embeds (WYSIWYG simple, sin tocar código).
- Logs del bot (errores recientes, última vez en línea, latencia).

### 2.7 Facturación (lo que el desarrollador te paga a TI)
- Su plan actual dentro de LicenseHub 565 (Free / Starter / Pro / Enterprise).
- Historial de sus propios pagos hacia ti.
- Botón de upgrade/downgrade.

## 3. Modo offline y resiliencia
La app siempre muestra el último dato sincronizado aunque no haya internet (cache local), con un banner claro de "Datos de hace X minutos — reconectando...". Nunca debe verse "en blanco" o romperse si se pierde la conexión al Servidor Central.

## 4. Notificaciones push (móvil) / notificaciones de escritorio
- Nueva venta realizada.
- Pago fallido / tarjeta rechazada (PayPal).
- Cliente solicitó reembolso.
- Bot desconectado de Discord (alerta urgente).
