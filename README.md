# Birthday Box

**Un regalo, mil emociones.**

Birthday Box reúne mensajes, enlaces y archivos de invitados para una celebración privada. Los regalos se mantienen ocultos hasta la fecha de revelación en `America/Bogota`.

## Stack
Next.js + TypeScript · Clerk · Neon PostgreSQL · Cloudflare R2 privado · Vercel.

## Estado v0.3
Base inicial de Next.js, autenticación Clerk, conexión Neon, esquema SQL y workflow para validar TypeScript y empaquetar un ZIP como artefacto de GitHub Actions.

## Configuración
1. Copia `.env.example` a `.env.local` y completa las credenciales de Clerk, Neon y R2.
2. Ejecuta `db/migrations/0001_initial.sql` en Neon.
3. Ejecuta `npm install` y `npm run dev`.

## Seguridad antes de producción
Esta es una base MVP, no un servicio listo para producción. Antes de aceptar archivos reales, implementar cuarentena y análisis antimalware, validación de contenido real, límites de tamaño/cantidad, rate limiting, CAPTCHA, moderación, reportes y políticas de retención/borrado. Mantener R2 privado y no subir secretos al repositorio.


## Cuentas y autenticación
- Clerk administra el registro, inicio de sesión, sesiones y perfil de cuenta.
- Rutas: `/sign-up`, `/sign-in` y `/cuenta`.
- Las rutas `/crear` y `/cuenta` requieren sesión.
- Configura Google y correo electrónico desde el panel de Clerk. No se guardan contraseñas en Birthday Box.
- Completa las variables `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` y `CLERK_SECRET_KEY` en el entorno de despliegue. Las URLs de acceso y retorno están documentadas en `.env.example`.
- El identificador de usuario de Clerk es la referencia de propiedad en la base de datos; no se almacena una copia de contraseñas ni credenciales.

La configuración del proveedor Google y las credenciales reales todavía requieren intervención en el panel de Clerk. No agregues secretos al repositorio.
