# Seguridad — LicenseHub 565

## 1. Credenciales sensibles

| Qué | Dónde vive | Cómo se protege |
|---|---|---|
| Discord Bot Token (de cada tenant) | Solo en Servidor Central | Cifrado AES-256-GCM, clave maestra fuera del código (gestor de secretos) |
| PayPal Client Secret | Solo en Servidor Central | Cifrado AES-256-GCM, nunca viaja a la app ni al bot |
| PayPal Client ID | Puede estar en frontend si es necesario | No es secreto, pero igual se transmite por HTTPS |
| Claves de licencia de clientes finales | Base de datos + mostradas al usuario | Hasheadas para búsqueda interna, mostradas enmascaradas en la UI salvo al dueño |
| JWT de sesión | LocalStorage/Keychain de cada app | Expiración corta (1h) + refresh token de larga duración guardado en almacenamiento seguro nativo |

## 2. Contra fuga/robo de claves de licencia
- El bot detecta automáticamente si una clave de licencia completa aparece en un canal público (regex sobre el formato `XXXX-XXXX-XXXX-XXXX`) y la borra, avisando por DM — descrito también en `02-BOT-DISCORD-565.md`.
- Una clave solo puede activarse en UNA cuenta de Discord. Si se intenta activar en una segunda cuenta, se bloquea y se alerta al dueño original por DM ("alguien intentó usar tu clave en otra cuenta, ¿fuiste tú?").
- Rotación de clave: el cliente puede regenerar su propia clave desde `/micuenta` si sospecha que se filtró, invalidando la anterior al instante.

## 3. Contra fraude de pagos
- Verificación de firma obligatoria en TODO webhook de PayPal (ver `05-INTEGRACION-PAYPAL.md`, sección 4) — sin esto, cualquiera podría enviar un webhook falso simulando un pago.
- Idempotencia estricta vía `webhook_event_id` único — evita doble activación por reintento de PayPal.
- Límite de intentos de activación manual (`/activar`) por usuario: 5 intentos cada 10 minutos, para evitar fuerza bruta de claves.

## 4. Aislamiento entre tenants (multi-tenancy segura)
- Row Level Security en PostgreSQL (ver `06-BASE-DE-DATOS.md`).
- Cada request a la API valida que el recurso solicitado (plan, licencia, transacción) pertenezca al `tenant_id` del JWT/API Key que hace la petición — rechazo con `403` si no coincide, incluso si el ID existe pero es de otro tenant (nunca revelar con un 404 vs 403 si el recurso existe o no, para no filtrar información).

## 5. Infraestructura
- HTTPS obligatorio en todos los endpoints (TLS 1.3), HSTS activado.
- Backups automáticos diarios de la base de datos, con retención de 30 días, probados periódicamente con un restore de prueba (un backup que nunca se probó restaurar no es un backup confiable).
- Logs de acceso administrativo (`/owner/*`) con alerta inmediata ante cualquier acceso fuera de patrones normales.

## 6. Cumplimiento y buenas prácticas
- Nunca se almacena el número de tarjeta del usuario final — PayPal se encarga de eso enteramente (LicenseHub nunca toca datos de tarjeta, lo cual simplifica mucho el cumplimiento PCI).
- Política de privacidad y términos de servicio claros para tenants y para clientes finales, accesibles desde la app y desde el servidor de Discord.
- El dato mínimo necesario: de un cliente final solo se guarda su Discord User ID (no su email, a menos que PayPal lo provea para el recibo).
