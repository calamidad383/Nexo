# CI/CD con GitHub Actions — Builds Multiplataforma

## 1. Estructura del repositorio sugerida

```
licensehub-565/
├── apps/
│   ├── desktop/        (código Tauri — Windows/macOS/Linux)
│   └── mobile/         (código Capacitor — Android/iOS)
├── packages/
│   ├── ui/              (componentes React compartidos entre desktop y mobile)
│   └── sdk/             (el paquete npm licensehub-565-sdk, Fase 3 del roadmap)
├── server/              (Servidor Central: API + webhooks)
├── bot/                 (Bot de Discord 565)
├── docs/                (este mismo paquete de archivos .md)
└── .github/
    └── workflows/
        ├── build-desktop.yml
        ├── build-mobile.yml
        ├── deploy-server.yml
        ├── deploy-bot.yml
        └── notify-discord.yml
```

## 2. `build-desktop.yml` (resumen del flujo)
- Se dispara al crear un tag (`v*.*.*`).
- Matriz de sistemas operativos: `windows-latest`, `macos-latest`, `ubuntu-latest`.
- Pasos: instalar dependencias → `tauri build` → subir los artefactos (`.exe`, `.dmg`, `.AppImage`) como assets del Release de GitHub.

## 3. `build-mobile.yml`
- Build de Android: corre en `ubuntu-latest`, usa Capacitor + Gradle, firma el `.aab` con el keystore guardado como GitHub Secret.
- Build de iOS: requiere `macos-latest` (obligatorio para compilar con Xcode), usa certificados y perfiles de aprovisionamiento guardados como GitHub Secrets, sube el `.ipa` a TestFlight automáticamente si está en rama `main`.

## 4. `deploy-server.yml` y `deploy-bot.yml`
- Al mergear a `main`: corre tests → build de la imagen Docker → push al registro → deploy automático al hosting (Railway/Render/VPS vía SSH).
- El Bot de Discord se reinicia con "rolling restart" (nunca un corte total) para no desconectar a todos los servidores de clientes a la vez.

## 5. `notify-discord.yml` — conecta GitHub con tu Servidor de Discord
- Al publicarse un Release nuevo, este workflow llama a un **Discord Webhook** (configurado en `#anuncios` y `#changelog-tecnico`, ver `03-SERVIDOR-DISCORD-565.md`) con:
  - Versión publicada.
  - Notas de la versión (tomadas automáticamente del cuerpo del Release de GitHub).
  - Links directos de descarga para cada sistema operativo.
- Esto cierra el círculo: un solo `git tag && git push --tags` termina generando los 5 instaladores Y anunciándolo automáticamente en Discord, sin trabajo manual.

## 6. Secrets necesarios en GitHub (nunca en el código)
```
TAURI_SIGNING_PRIVATE_KEY
TAURI_SIGNING_PRIVATE_KEY_PASSWORD
ANDROID_KEYSTORE_BASE64
ANDROID_KEYSTORE_PASSWORD
IOS_CERTIFICATE_BASE64
IOS_PROVISIONING_PROFILE_BASE64
APPLE_API_KEY
DOCKER_REGISTRY_TOKEN
SSH_DEPLOY_KEY
DISCORD_WEBHOOK_URL_ANUNCIOS
```
(Nota: NINGÚN secret de PayPal de ningún tenant vive aquí — esos son credenciales por-tenant que se guardan cifradas en la base de datos del Servidor Central, ver `05-INTEGRACION-PAYPAL.md`. Los secrets de GitHub son solo para firmar/publicar la aplicación misma.)

## 7. Entornos (environments de GitHub)
- `staging`: despliega automáticamente en cada push a `develop`, apunta a PayPal Sandbox por defecto.
- `production`: requiere aprobación manual (protección de environment en GitHub) antes de desplegar, apunta a PayPal Live.
