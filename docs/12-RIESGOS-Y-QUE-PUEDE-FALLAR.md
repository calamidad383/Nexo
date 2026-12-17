# Riesgos y Qué Puede Fallar — LicenseHub 565

Documentar esto DESDE EL INICIO (antes de que pase) es lo que separa un proyecto "bien balanceado" de uno que se rompe la primera vez que algo sale distinto al camino feliz.

## 1. Riesgos técnicos

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Webhook de PayPal llega duplicado o fuera de orden | Alta (es normal en sistemas de webhooks) | Medio si no se maneja | Idempotencia por `webhook_event_id` (ya en el diseño, `06-BASE-DE-DATOS.md`) |
| El bot se desconecta de Discord en el momento exacto de un pago | Media | Alto (cliente pagó, no recibió su rol) | Cron de reconciliación cada 15 min + job de reconciliación de pagos sin licencia cada hora (`08-MANEJO-DE-ERRORES.md`) |
| Un tenant borra o revoca su propio bot token sin avisar | Media | Medio | Detección automática de `BOT_TOKEN_INVALIDO`, notificación inmediata en la app |
| Caída del Servidor Central (hosting) | Baja-Media | Alto (todo el sistema depende de él) | Monitoreo con healthchecks, alertas automáticas, plan de hosting con SLA, backups listos para restaurar rápido |
| Un desarrollador comparte su Client Secret de PayPal por error (ej. en un canal público) | Baja pero posible | Alto (riesgo de fraude en SU cuenta de PayPal) | La app nunca muestra el Client Secret completo una vez guardado (solo "configurado ✓"), reduce la tentación/posibilidad de copiarlo y pegarlo accidentalmente en otro lado |

## 2. Riesgos de negocio

| Riesgo | Mitigación |
|---|---|
| Pocos desarrolladores de bots conocen que este problema (monetizar su bot) tiene solución fácil | Tu servidor de Discord como demo + contenido educativo mostrando el caso de uso con tus propios bots |
| Un tenant grande se va a una solución propia una vez que ve cómo funciona (riesgo de "aprenden y se van") | El valor no está solo en el código, está en que NO tienen que mantenerlo, actualizarlo ni dar soporte — vender eso explícitamente |
| Competencia de soluciones genéricas de pago (Stripe, LaunchPass, Whop) que no son específicas para bots de Discord | Diferenciación clara: integración nativa con roles de Discord y comandos, no un checkout genérico pegado con cinta adhesiva |
| Dependencia total de PayPal (si PayPal cierra una cuenta por sospecha de fraude, afecta directamente al tenant) | Roadmap Fase 3: agregar Stripe como alternativa, para no depender de un solo proveedor |

## 3. Riesgos legales y de cumplimiento
- Cada tenant es responsable legal de SU cobro a sus clientes finales (términos de servicio deben dejarlo claro: LicenseHub es la infraestructura, no la entidad que vende el producto final al usuario de Discord).
- Revisar que el modelo de suscripciones recurrentes cumpla con las políticas de PayPal para "billing agreements" (hay reglas específicas sobre mostrar claramente el monto y la frecuencia antes de cobrar).

## 4. Qué pasa si el Servidor Central se cae por completo (peor escenario)
1. El Bot 565 sigue funcionando con la última data en caché local (modo degradado: puede seguir confirmando licencias que ya verificó recientemente, pero no puede procesar pagos nuevos).
2. Se muestra un mensaje claro a cualquiera que intente `/comprar`: "El sistema de pagos está en mantenimiento temporal, intenta en unos minutos."
3. Ningún pago se pierde: PayPal reintenta los webhooks automáticamente durante hasta 72 horas si el Servidor Central no responde, así que en cuanto vuelva a estar en línea, procesa todo lo pendiente sin que el cliente tenga que volver a pagar.

## 5. Qué pasa si alguien intenta estafar usando LicenseHub (comprar, usar, pedir chargeback en PayPal sin pasar por el flujo de cancelación)
Ver `09-REEMBOLSOS-Y-POLITICAS.md`, sección 3 (Disputas y chargebacks) — el sistema guarda evidencia de uso específicamente para que el tenant pueda defenderse ante PayPal con datos reales, no solo "su palabra contra la nuestra".
