# Integración con PayPal — Client ID y Client Secret

## 1. Qué son exactamente estas credenciales

PayPal usa un modelo de autenticación OAuth2 de aplicación. Cada desarrollador (tenant) que use LicenseHub 565 debe crear su propia "App" en el [PayPal Developer Dashboard](https://developer.paypal.com) y de ahí obtiene DOS credenciales:

- **Client ID**: identifica públicamente la aplicación. No es secreto — puede incluso viajar al frontend (el botón de checkout de PayPal lo necesita en el navegador/app).
- **Client Secret** (lo que mencionas como "PayPal Server ID" — técnicamente se llama **Client Secret**, es la contraparte privada del Client ID): NUNCA debe salir del Servidor Central. Se usa para:
  - Generar tokens de acceso OAuth2 (`POST /v1/oauth2/token`).
  - Verificar la autenticidad de los webhooks que llegan de PayPal.
  - Ejecutar reembolsos y consultas de transacciones.

**Regla de oro de seguridad**: el Client Secret JAMÁS se guarda en la Aplicación de escritorio/móvil en texto plano, ni se envía al bot de Discord. Solo vive, cifrado, en la base de datos del Servidor Central, y solo el propio Servidor Central lo usa para hablar con la API de PayPal.

## 2. Flujo para que el desarrollador conecte su cuenta PayPal

1. En la app, pantalla "Conectar PayPal" con dos campos: `Client ID` y `Client Secret`, más un selector de entorno: **Sandbox** (pruebas) o **Live** (producción).
2. Al guardar, la Aplicación NO guarda nada localmente: envía ambos valores por HTTPS (TLS 1.3) al Servidor Central.
3. El Servidor Central:
   - Cifra el Client Secret con AES-256-GCM usando una clave maestra almacenada en un gestor de secretos (ej. variables de entorno seguras, o un servicio como AWS Secrets Manager / Doppler).
   - Hace una llamada de prueba a PayPal (`POST /v1/oauth2/token`) para confirmar que las credenciales son válidas ANTES de guardarlas como "activas".
   - Si son inválidas, responde con un error claro: "Las credenciales de PayPal no son válidas. Verifica que copiaste el Client ID y Client Secret completos desde developer.paypal.com".
4. Una vez validadas, el Servidor Central registra automáticamente los **webhooks de PayPal** necesarios contra la cuenta del desarrollador, apuntando a `https://api.licensehub565.com/webhooks/paypal/{tenant_id}`.

## 3. Eventos de webhook que se escuchan

| Evento de PayPal | Qué hace LicenseHub 565 |
|---|---|
| `CHECKOUT.ORDER.APPROVED` | Captura el pago y genera la licencia. |
| `PAYMENT.CAPTURE.COMPLETED` | Confirma el pago, marca la transacción como `completada`. |
| `PAYMENT.CAPTURE.DENIED` | Marca como `fallida`, notifica al usuario que reintente. |
| `BILLING.SUBSCRIPTION.ACTIVATED` | Activa una suscripción recurrente (planes mensuales). |
| `BILLING.SUBSCRIPTION.CANCELLED` | Marca la licencia para expirar al final del ciclo ya pagado (no de inmediato — ver política de reembolsos). |
| `BILLING.SUBSCRIPTION.PAYMENT.FAILED` | Notifica al cliente que actualice su método de pago; tras 3 intentos fallidos, se suspende el acceso. |
| `CUSTOMER.DISPUTE.CREATED` | Alerta inmediata al desarrollador (posible chargeback) — ver `09-REEMBOLSOS-Y-POLITICAS.md`. |
| `PAYMENT.CAPTURE.REFUNDED` | Revoca la licencia y quita el rol premium automáticamente. |

## 4. Verificación de autenticidad de cada webhook (anti-fraude)

PayPal firma cada webhook con cabeceras (`PAYPAL-TRANSMISSION-SIG`, `PAYPAL-CERT-URL`, `PAYPAL-AUTH-ALGO`, etc.). El Servidor Central **debe** verificar esta firma contra el `webhook_id` registrado antes de procesar cualquier evento, usando el endpoint oficial de verificación de PayPal (`POST /v1/notifications/verify-webhook-signature`). Un webhook que no pase esta verificación se descarta y se registra como posible intento de fraude — esto es innegociable, es la defensa #1 contra que alguien falsifique un "pago exitoso" sin haber pagado realmente.

## 5. Checkout: cómo se ve para el usuario final

1. El usuario hace clic en `/comprar` dentro de Discord.
2. El Bot 565 pide al Servidor Central que cree una "Orden" (`POST /v2/checkout/orders` en la API de PayPal, usando las credenciales del tenant correspondiente).
3. El Servidor Central devuelve un link único de aprobación de PayPal.
4. El bot envía ese link al usuario (botón en el embed, o DM).
5. El usuario paga en la página de PayPal (fuera de Discord, como debe ser — nunca se pide tarjeta dentro del bot).
6. PayPal redirige de vuelta y dispara el webhook que activa todo el flujo descrito en `01-ARQUITECTURA-TECNICA.md`.

## 6. Modo Sandbox vs Live
Cada tenant puede tener configuradas AMBAS credenciales (sandbox y live) simultáneamente, con un switch claro en la app ("Estás en modo PRUEBA" con una barra amarilla de advertencia) para que nunca confundan ventas de prueba con ventas reales — un bug clásico que genera soporte innecesario si no se diferencia visualmente.
