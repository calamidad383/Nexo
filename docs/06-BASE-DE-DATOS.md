# Esquema de Base de Datos — LicenseHub 565 (PostgreSQL)

## tenants
```
id                  UUID PK
nombre              TEXT
email_contacto      TEXT
plan_licensehub     ENUM('free','starter','pro','enterprise')
estado              ENUM('activo','suspendido','cancelado')
creado_en           TIMESTAMP
```

## tenant_bots
```
id                  UUID PK
tenant_id           UUID FK -> tenants.id
discord_bot_token   TEXT (cifrado AES-256)
discord_bot_id      TEXT
estado_conexion     ENUM('conectado','desconectado','token_invalido')
ultima_vez_online   TIMESTAMP
```

## tenant_paypal_credentials
```
id                  UUID PK
tenant_id           UUID FK -> tenants.id
entorno             ENUM('sandbox','live')
client_id           TEXT
client_secret_cifrado TEXT (AES-256-GCM)
webhook_id          TEXT
estado              ENUM('valido','invalido','sin_configurar')
creado_en           TIMESTAMP
actualizado_en      TIMESTAMP
```

## planes
```
id                  UUID PK
tenant_id           UUID FK -> tenants.id
nombre              TEXT
precio_centavos     INTEGER
moneda              TEXT DEFAULT 'USD'
duracion_dias       INTEGER (NULL si es vitalicio)
rol_discord_id      TEXT
activo              BOOLEAN
creado_en           TIMESTAMP
```

## clientes_finales
```
id                  UUID PK
tenant_id           UUID FK -> tenants.id
discord_user_id     TEXT
email               TEXT (opcional, si PayPal lo provee)
creado_en           TIMESTAMP
UNIQUE(tenant_id, discord_user_id)
```

## licencias
```
id                  UUID PK
tenant_id           UUID FK -> tenants.id
cliente_id          UUID FK -> clientes_finales.id
plan_id             UUID FK -> planes.id
clave               TEXT UNIQUE  -- formato: XXXX-XXXX-XXXX-XXXX
estado              ENUM('activa','expirada','revocada','reembolsada','pendiente')
fecha_inicio        TIMESTAMP
fecha_expiracion    TIMESTAMP (NULL si vitalicia)
creado_en           TIMESTAMP
```

## transacciones
```
id                  UUID PK
tenant_id           UUID FK -> tenants.id
licencia_id         UUID FK -> licencias.id (NULL hasta que se active)
paypal_order_id     TEXT UNIQUE
paypal_capture_id   TEXT
monto_centavos      INTEGER
moneda              TEXT
estado              ENUM('pendiente','completada','fallida','reembolsada','disputada')
webhook_event_id    TEXT UNIQUE  -- CRÍTICO: evita procesar el mismo webhook dos veces (idempotencia)
creado_en           TIMESTAMP
actualizado_en      TIMESTAMP
```

## reembolsos
```
id                  UUID PK
transaccion_id      UUID FK -> transacciones.id
motivo              TEXT
solicitado_por      ENUM('cliente','admin_tenant','owner_licensehub','paypal_dispute')
estado              ENUM('solicitado','aprobado','procesado','rechazado')
monto_centavos      INTEGER
creado_en           TIMESTAMP
procesado_en        TIMESTAMP
```

## logs_auditoria
```
id                  UUID PK
tenant_id           UUID FK -> tenants.id (NULL si es acción del owner de LicenseHub)
actor               TEXT  -- quién hizo la acción (user id, "sistema", "owner")
accion              TEXT  -- ej. "licencia.revocada", "credenciales_paypal.actualizadas"
detalle_json        JSONB
creado_en           TIMESTAMP
```

## Índices críticos
- `licencias(clave)` — búsqueda instantánea al validar en Discord.
- `licencias(cliente_id, estado)` — consulta frecuente del bot ("¿tiene licencia activa?").
- `transacciones(webhook_event_id)` — UNIQUE, es la defensa contra procesar un webhook duplicado.
- `clientes_finales(tenant_id, discord_user_id)` — UNIQUE compuesto, evita duplicados por tenant.

## Row Level Security (RLS)
Se activa RLS en PostgreSQL sobre TODAS las tablas que tienen `tenant_id`, con una política que solo permite leer/escribir filas donde `tenant_id = current_setting('app.current_tenant')`. Esto es una segunda capa de defensa además de filtrar por `tenant_id` en cada query del backend — si algún día hay un bug en el código de la API, RLS evita que un tenant vea datos de otro por accidente.
