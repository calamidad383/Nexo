# Servidor de Discord 565 — Estructura y Rol en el Ecosistema

## 1. Doble función del servidor

Tu servidor de Discord cumple dos papeles simultáneos:
1. **Demo viva** para prospectos (desarrolladores de bots que quieren ver LicenseHub funcionando antes de pagar).
2. **Centro de soporte y comunidad** para clientes ya activos.

## 2. Estructura de categorías y canales sugerida

```
📢 INICIO
 ├─ #bienvenida (mensaje automático + botón "Ver planes")
 ├─ #anuncios (sincronizado automáticamente con los releases de GitHub vía webhook)
 └─ #reglas

🧪 DEMO EN VIVO
 ├─ #demo-licensehub (el bot 565 funcionando con datos ficticios para que prospectos prueben /planes, /comprar, etc.)
 └─ #casos-de-exito (capturas/testimonios de tenants reales, incluyendo tus propios bots como primer caso de uso)

💳 CLIENTES (acceso solo con rol "Tenant Activo")
 ├─ #soporte-general
 ├─ #soporte-prioritario (solo plan Pro/Enterprise)
 ├─ #estado-del-servicio (status page embebido, incidentes en tiempo real)
 ├─ #solicitudes-de-funciones
 └─ #changelog-tecnico (detalle de cada versión, con link al release de GitHub)

🛠️ DESARROLLADORES
 ├─ #sdk-y-docs (link a la documentación del SDK npm)
 ├─ #webhooks-y-api
 └─ #bugs-reportados

🔒 STAFF (privado)
 ├─ #admin-pagos
 ├─ #admin-incidentes
 └─ #admin-roadmap
```

## 3. Roles del servidor

| Rol | Quién lo tiene | Permisos especiales |
|---|---|---|
| `Owner 565` | Tú | Todo, incluye comandos `/owner` del bot |
| `Staff Soporte` | Tu equipo (si creces) | Gestión de tickets, ver `#admin-incidentes` |
| `Tenant Activo` | Desarrolladores con suscripción pagando | Acceso a canales de soporte prioritario |
| `Tenant Free` | Desarrolladores en plan gratuito/trial | Acceso limitado a soporte general |
| `Beta Tester` | Usuarios seleccionados para probar funciones nuevas | Acceso a canal de features experimentales |

## 4. Automatizaciones del servidor (vía el mismo Bot 565 o un bot de utilidades adicional)

- **Verificación de entrada**: al unirse, un flujo de verificación simple (botón de reacción o captcha básico) para evitar bots de spam.
- **Auto-asignación de rol por suscripción**: cuando el Servidor Central confirma que alguien se suscribió a LicenseHub (como tenant), el bot le asigna `Tenant Activo` automáticamente — el mismo mecanismo que el bot replica para los CLIENTES de tus tenants, así que es código reutilizado.
- **Sincronización de changelog**: un GitHub Action, al publicar un release, llama a un webhook de Discord que postea automáticamente en `#anuncios` y `#changelog-tecnico` con las notas de la versión (ver `13-CI-CD-GITHUB.md`).
- **Alertas de incidentes**: si el Servidor Central detecta una caída (healthcheck fallido 3 veces seguidas), postea automáticamente en `#estado-del-servicio` y notifica al rol `Staff Soporte`.

## 5. Por qué el servidor "puede ser soporte o tener más opciones" (tu pregunta original)

Tiene sentido que dudaras cuánto peso darle al servidor: la respuesta es que **no es el producto, es el canal de confianza**. La gente no compra una suscripción de $20/mes a una app que nunca ha visto funcionar. El servidor es donde:
- Ven el bot resolviendo un caso real (tus propios bots).
- Hablan contigo o tu equipo antes de pagar (reduce fricción de venta).
- Reciben soporte después de pagar (reduce cancelaciones/reembolsos — ver `09-REEMBOLSOS-Y-POLITICAS.md`).

Con el tiempo, el servidor también puede monetizarse de forma secundaria (Server Subscriptions nativas de Discord, canales exclusivos de contenido educativo sobre cómo monetizar bots), pero esa es una capa **opcional de fase 2**, no el núcleo del negocio (ver `11-ROADMAP-FUTURO.md`).
