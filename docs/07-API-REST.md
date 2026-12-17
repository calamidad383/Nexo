# API REST — Servidor Central LicenseHub 565

## Autenticación
- La **Aplicación** se autentica con JWT (login de usuario del tenant) — header `Authorization: Bearer <jwt>`.
- El **Bot de Discord** se autentica con una API Key de servicio por tenant — header `X-Bot-Key: <api_key>`.
- Los **webhooks de PayPal** se validan por firma (ver `05-INTEGRACION-PAYPAL.md`), no llevan JWT.

## Endpoints principales

### Autenticación y cuenta
```
POST   /auth/registro
POST   /auth/login
POST   /auth/refresh-token
POST   /auth/discord-oauth
```

### Gestión del bot del tenant
```
POST   /tenants/{id}/bot/conectar          body: { discord_bot_token }
GET    /tenants/{id}/bot/estado
DELETE /tenants/{id}/bot/desconectar
```

### PayPal
```
POST   /tenants/{id}/paypal/credenciales    body: { client_id, client_secret, entorno }
GET    /tenants/{id}/paypal/estado
POST   /webhooks/paypal/{tenant_id}         (llamado por PayPal, no por el usuario)
```

### Planes
```
GET    /tenants/{id}/planes
POST   /tenants/{id}/planes
PATCH  /tenants/{id}/planes/{plan_id}
DELETE /tenants/{id}/planes/{plan_id}
```

### Licencias (usado principalmente por el Bot de Discord)
```
GET    /tenants/{id}/licenses/by-discord-id/{discordUserId}
POST   /tenants/{id}/licenses/activar        body: { clave, discordUserId }
POST   /tenants/{id}/licenses/{id}/revocar
POST   /tenants/{id}/licenses/{id}/extender  body: { dias }
```

### Checkout
```
POST   /tenants/{id}/checkout/crear-orden    body: { planId, discordUserId }
GET    /tenants/{id}/checkout/{orderId}/estado
```

### Reembolsos
```
POST   /tenants/{id}/reembolsos               body: { transaccionId, motivo }
GET    /tenants/{id}/reembolsos
```

### Clientes finales y estadísticas
```
GET    /tenants/{id}/clientes
GET    /tenants/{id}/clientes/{id}/historial
GET    /tenants/{id}/estadisticas?rango=30d
GET    /tenants/{id}/transacciones?estado=completada&desde=&hasta=
```

## Formato estándar de respuesta
```json
{
  "exito": true,
  "datos": { },
  "error": null
}
```
En caso de error:
```json
{
  "exito": false,
  "datos": null,
  "error": {
    "codigo": "PAYPAL_CREDENCIALES_INVALIDAS",
    "mensaje": "Las credenciales de PayPal no son válidas.",
    "detalle_tecnico": "..."
  }
}
```
(El catálogo completo de códigos de error está en `08-MANEJO-DE-ERRORES.md`.)

## Rate limiting
- 100 requests/minuto por tenant en endpoints generales.
- 10 requests/minuto en `/checkout/crear-orden` por usuario de Discord (evita spam de links de pago).
- Webhooks de PayPal: sin límite (pero con verificación de firma obligatoria).

## Versionado
Todos los endpoints llevan el prefijo `/v1/` desde el día uno (`/v1/tenants/...`), para poder introducir `/v2/` en el futuro sin romper integraciones existentes (importante una vez que terceros empiecen a usar el SDK directamente).
