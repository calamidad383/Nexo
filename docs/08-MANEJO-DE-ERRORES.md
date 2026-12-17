# Catálogo de Errores y su Manejo — LicenseHub 565

Principio general: **ningún error debe dejar al sistema en un estado ambiguo**. Cada error tiene una causa documentada, un mensaje humano, y una acción de recuperación automática o manual ya definida de antemano.

## 1. Errores de PayPal

| Código | Causa | Qué hace el sistema | Qué ve el usuario |
|---|---|---|---|
| `PAYPAL_CREDENCIALES_INVALIDAS` | Client ID/Secret incorrectos o revocados | No se guardan; estado queda `sin_configurar` | "Las credenciales de PayPal no son válidas. Verifica que las copiaste completas." |
| `PAYPAL_TOKEN_EXPIRADO` | El access token OAuth2 de PayPal venció | Se renueva automáticamente con el refresh flow; si falla, se marca `invalido` | Solo visible si falla la renovación: "Reconecta tu cuenta de PayPal" |
| `PAYPAL_WEBHOOK_FIRMA_INVALIDA` | Alguien intenta falsificar un webhook, o configuración de webhook_id incorrecta | Se descarta el evento, se registra en `logs_auditoria` como posible fraude, se alerta al owner | (no se muestra nada al usuario final, es interno) |
| `PAYPAL_PAGO_RECHAZADO` | Tarjeta/fondos insuficientes | Transacción marcada `fallida`, no se genera licencia | "Tu pago no pudo procesarse. Intenta con otro método." |
| `PAYPAL_ORDEN_EXPIRADA` | El usuario tardó más de 15 min en pagar el link | Orden marcada `expirada` | "Este link de pago expiró. Usa `/comprar` de nuevo." |
| `PAYPAL_WEBHOOK_DUPLICADO` | PayPal reenvía un evento ya procesado (reintento normal de su lado) | Se detecta por `webhook_event_id` único y se ignora silenciosamente | (invisible, comportamiento correcto) |

## 2. Errores del Bot de Discord

| Código | Causa | Qué hace el sistema | Qué ve el usuario |
|---|---|---|---|
| `BOT_TOKEN_INVALIDO` | El desarrollador pegó un token de bot incorrecto o revocado en Discord Developer Portal | No se guarda; `estado_conexion = token_invalido` | "Ese token no es válido. Verifica que lo copiaste correctamente desde el Discord Developer Portal." |
| `BOT_SIN_PERMISOS` | El bot no tiene permiso `Manage Roles` en el servidor | El bot avisa en el primer canal donde tenga permiso de escribir | "No tengo permiso para asignar roles. Pide a un administrador que me dé el permiso `Manage Roles`." |
| `BOT_ROL_JERARQUIA` | El rol premium a asignar está por ENCIMA del rol del bot en la jerarquía de Discord | Falla la asignación, se reintenta tras notificar | "No puedo asignar ese rol porque está más alto que mi propio rol. Muévelo por debajo del rol del bot." |
| `BOT_DESCONECTADO` | El bot se cayó (crash, reinicio de Discord, rate limit de Discord) | Reconexión automática con backoff exponencial (1s, 2s, 4s... hasta 5 min) | Alerta push al desarrollador si supera 5 minutos desconectado |
| `BOT_RATE_LIMIT_DISCORD` | Se excedió el límite de requests de la API de Discord | Se encola la acción y se reintenta tras el tiempo indicado por Discord | (invisible si se resuelve rápido; log interno) |

## 3. Errores de sincronización (la categoría más importante para "que no haya bugs")

| Código | Causa | Qué hace el sistema |
|---|---|---|
| `DESINCRONIZACION_LICENCIA_ROL` | La base de datos dice que la licencia expiró pero el usuario aún tiene el rol (ej. el bot estuvo caído cuando debía quitarlo) | El cron de verificación cada 15 min (ver `02-BOT-DISCORD-565.md`, sección 5.2) detecta y corrige automáticamente |
| `DESINCRONIZACION_PAGO_SIN_LICENCIA` | PayPal confirma el pago pero falló la generación de la licencia (ej. caída de base de datos en el momento exacto) | Job de reconciliación corre cada hora: compara transacciones `completada` sin licencia asociada y genera la licencia faltante, notificando al owner para revisión manual |
| `LICENCIA_DUPLICADA` | Un bug generara dos claves para la misma transacción | Constraint UNIQUE en base de datos lo previene a nivel estructural (no solo a nivel de código) |

## 4. Errores de la Aplicación (desktop/móvil)

| Código | Causa | Qué ve el usuario |
|---|---|---|
| `APP_SIN_CONEXION` | No hay internet o el Servidor Central no responde | Banner: "Sin conexión. Mostrando los últimos datos sincronizados (hace X min)." |
| `APP_SESION_EXPIRADA` | El JWT venció | Redirige a login, guardando el estado de lo que estaba haciendo para no perder el progreso |
| `APP_VERSION_DESACTUALIZADA` | El backend requiere una versión mínima de la app que el usuario no tiene | "Hay una actualización disponible. Actualiza para seguir usando LicenseHub." + link de descarga |

## 5. Principio de diseño: todo error se audita
Cada error, sin excepción, se escribe en la tabla `logs_auditoria` con tenant, timestamp, código y contexto — esto es lo que permite, meses después, detectar patrones (ej. "el 80% de los `BOT_ROL_JERARQUIA` pasan en la primera hora después de invitar el bot" → se decide agregar una validación automática al momento de la invitación, cerrando el bug de raíz en vez de solo reaccionando).
