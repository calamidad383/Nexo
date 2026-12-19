# Nexora

Panel privado para preparar planes y perfiles de un ecosistema de bots y comunidades de Discord. Esta primera versión incluye acceso por cuenta, gestión de planes y perfiles, documentación original y una interfaz adaptable a móvil y escritorio.

## Estado real

- Los planes y perfiles se guardan en Lovable Cloud y cada cuenta solo puede acceder a sus propios datos.
- No hay cobros activos ni licencias emitidas.
- Las descargas (Android APK, Windows, macOS y Linux) se compilan en GitHub Actions al publicar una etiqueta `v*` y quedan en [Releases](https://github.com/calamidad383/Nexo/releases/latest). No están firmadas por Apple ni Microsoft. iPhone y iPad no admiten instalación directa desde GitHub.
- NEXO está identificado en Discord, pero todavía necesita permisos de gestión para crear canales y administrar roles.
- Los precios y políticas mencionados en `docs/` son propuestas de la documentación original, no condiciones confirmadas.

## Desarrollo

El proyecto usa TanStack Start, React, TypeScript, Tailwind CSS y Lovable Cloud.

```sh
bun install
bun run dev
bun test
```

La configuración privada de Lovable Cloud se mantiene fuera de GitHub. No añadas archivos `.env`, contraseñas, tokens de Discord ni credenciales de PayPal al repositorio.

## Documentación

Los 15 documentos originales están en [`docs/`](docs/). Explican la visión, arquitectura, bot, servidor, aplicaciones, pagos, seguridad y distribución prevista. Las funciones que todavía no están implementadas se presentan como pendientes, nunca como disponibles.
