# Reembolsos, Cancelaciones y Políticas — LicenseHub 565

## 1. Dos niveles de reembolso (no confundirlos)

1. **Nivel A — Cliente final → Tenant**: el usuario de Discord le pide un reembolso al desarrollador (ej. compró el plan premium de un bot de moderación y no le gustó).
2. **Nivel B — Tenant → Ti (dueño de LicenseHub)**: el desarrollador cancela su suscripción a LicenseHub 565 y pide reembolso de SU pago mensual a ti.

Cada uno tiene su propio flujo, pero ambos usan la misma infraestructura técnica (PayPal Refunds API).

## 2. Política de reembolso Nivel A (configurable por cada tenant, con un default razonable)

**Default recomendado**: reembolso completo si se solicita dentro de las primeras 48 horas Y el uso del servicio fue mínimo (menos de X comandos premium usados — esto evita abuso de "comprar, usar todo, pedir reembolso"). Pasado ese plazo, reembolso a discreción del desarrollador.

Flujo:
1. Cliente usa `/cancelar` → se le pregunta si quiere cancelar solamente (sin reembolso, deja de renovar) o solicitar reembolso.
2. Si pide reembolso → se crea un registro en `reembolsos` con estado `solicitado` y se notifica al staff del tenant en `#admin-pagos` (en SU servidor) o vía la app (notificación push).
3. El admin del tenant aprueba o rechaza desde la Aplicación (botón directo en la vista de esa transacción).
4. Al aprobar → el Servidor Central llama a `POST /v2/payments/captures/{capture_id}/refund` de PayPal.
5. PayPal confirma → webhook `PAYMENT.CAPTURE.REFUNDED` → licencia se marca `reembolsada` → Bot 565 quita el rol premium inmediatamente.
6. Se notifica al cliente: "Tu reembolso de $X fue procesado y debería reflejarse en 3-5 días hábiles según PayPal."

## 3. Disputas y chargebacks (PayPal Dispute) — el caso más delicado

Cuando un usuario abre una disputa DIRECTAMENTE en PayPal (sin pasar por `/cancelar`), llega el webhook `CUSTOMER.DISPUTE.CREATED`. Esto es más grave porque puede afectar la reputación de la cuenta de PayPal del tenant.

- El sistema NO revoca la licencia automáticamente al recibir solo la apertura de disputa (para no penalizar al cliente antes de tiempo), pero SÍ alerta inmediatamente al tenant con toda la evidencia disponible (fecha de compra, uso del servicio, comunicaciones previas) para que responda dentro del plazo de PayPal (usualmente 10 días).
- Si la disputa se resuelve a favor del comprador (`CUSTOMER.DISPUTE.RESOLVED` con resultado desfavorable), ENTONCES sí se revoca la licencia automáticamente.
- Se recomienda a cada tenant mantener evidencia de uso (logs de comandos usados) precisamente para poder defenderse en estos casos — esta es una razón más para que `logs_auditoria` sea exhaustivo.

## 4. Política de reembolso Nivel B (tu negocio, LicenseHub 565 hacia tus tenants)

Sugerido: **7 días de garantía** desde la primera suscripción (no aplica a renovaciones), sin preguntas, para bajar la fricción de los primeros clientes. Pasado ese periodo, solo prorrateo si decides ofrecerlo (opcional, no obligatorio).

## 5. Qué pasa con una suscripción cancelada (no reembolsada) — Nivel A

Cuando alguien cancela pero NO pide reembolso, el acceso premium **continúa activo hasta el final del periodo ya pagado**, y luego simplemente no se renueva. Esto es justo para el cliente (ya pagó ese mes) y evita soporte innecesario de gente reclamando "pagué y me quitaron el acceso de inmediato".

## 6. Transparencia obligatoria
Todo cambio de estado de una licencia (activada, revocada, reembolsada, extendida) genera automáticamente un mensaje al cliente final (DM de Discord) explicando qué pasó y por qué. Nunca debe desaparecer un rol premium sin que el usuario reciba una explicación — esto es lo que más genera tickets de soporte y desconfianza si se hace mal.
