# Glosario y Preguntas Frecuentes — LicenseHub 565

## Glosario

- **Tenant**: cada desarrollador/cliente que usa LicenseHub 565 para monetizar su propio bot de Discord.
- **Cliente final**: el usuario de Discord que le compra una suscripción premium a un tenant (no a ti directamente).
- **Licencia**: el registro que representa el acceso premium de un cliente final a un plan específico, identificado por una clave única.
- **Client ID (PayPal)**: identificador público de la app de PayPal del tenant.
- **Client Secret (PayPal)**: la credencial privada de la app de PayPal del tenant (a veces mencionada informalmente como "Server ID" o "Secret Key" — técnicamente en la documentación oficial de PayPal se llama *Client Secret*).
- **Webhook**: notificación automática que PayPal (o GitHub) envía al Servidor Central cuando ocurre un evento (pago, reembolso, nuevo release).
- **Multi-tenancy**: arquitectura donde un mismo sistema sirve a muchos clientes (tenants) manteniendo sus datos completamente aislados entre sí.
- **Idempotencia**: propiedad que garantiza que procesar el mismo evento dos veces no produce un resultado duplicado (crítico para webhooks).
- **RLS (Row Level Security)**: mecanismo de PostgreSQL que restringe qué filas puede ver/modificar cada consulta según el tenant actual.
- **MRR (Monthly Recurring Revenue)**: ingreso recurrente mensual, la métrica clave de un negocio de suscripciones.
- **Churn**: tasa de cancelación de clientes en un periodo.

## FAQ

**¿El Client ID de PayPal es seguro de mostrar en la app?**
Sí. El Client ID es público por diseño (viaja al navegador en cualquier checkout de PayPal). Lo que nunca debe exponerse es el Client Secret.

**¿Qué pasa si un tenant cambia de cuenta de PayPal?**
Simplemente reconecta nuevas credenciales desde la app; las licencias ya activas no se ven afectadas (viven en la base de datos de LicenseHub, no dependen de que la cuenta de PayPal siga siendo la misma).

**¿Puedo usar esto con un bot que ya tengo funcionando (como AI WORLD DISTRIBUTOR o el RAG bot)?**
Sí — ese es justo el "Modelo B" del SDK (ver `01-ARQUITECTURA-TECNICA.md`, sección 4): se integra como un paquete dentro del código existente, sin reemplazar el bot completo.

**¿Qué pasa si PayPal suspende la cuenta de un tenant?**
Las licencias ya activas y pagadas siguen funcionando con normalidad (no dependen de que PayPal siga operando para validar accesos ya otorgados). Solo se ve afectada la capacidad de procesar NUEVOS pagos o reembolsos hasta que resuelva la suspensión con PayPal directamente.

**¿Por qué PostgreSQL y no una base de datos NoSQL?**
Porque licencias, pagos y reembolsos tienen relaciones estrictas entre sí (una licencia pertenece a una transacción, que pertenece a un cliente, que pertenece a un tenant) y necesitan integridad referencial fuerte — exactamente el caso de uso donde una base de datos relacional es la decisión correcta, no una preferencia arbitraria.

**¿Cómo se diferencia esto de simplemente usar un bot de pagos genérico que ya existe?**
Los bots de pago genéricos no conocen el concepto de "plan con rol de Discord ligado a una duración y renovable", ni manejan multi-tenancy real, ni dan una app de escritorio/móvil para administrar el negocio sin depender de comandos de Discord para todo.

**¿Qué pasa si se acumulan demasiados tenants para un solo bot multi-tenant?**
Se activa el sharding documentado en el roadmap Fase 4 (`11-ROADMAP-FUTURO.md`) — cada shard maneja un subconjunto de servidores, coordinados por el Servidor Central.
