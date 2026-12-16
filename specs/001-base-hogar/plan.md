# Plan de implementación: fase 1, base de la app y el hogar

**Spec**: [spec.md](./spec.md) | **Fecha**: 2026-12-16

## Resumen
PWA en React con login de Google, hogares con invitaciones por enlace, perfiles y roles, selector hogar/personal y la pantalla "Hoy" vacía. Datos en Firestore detrás de una capa de datos propia, con un modo demo en local que no necesita Firebase.

## Contexto técnico
- **Lenguaje**: TypeScript 7, React 19, React Router 8.
- **Build**: Vite 8 con `vite-plugin-pwa` (manifest y service worker).
- **Estilos**: Tailwind CSS 4 con tokens de color de la constitución. Inter vía `@fontsource-variable/inter` (sin CDN). Iconos `lucide-react`.
- **Backend**: Firebase 13 (Auth con Google, Firestore con caché offline persistente).
- **Tests**: Vitest para la lógica pura (permisos, invitaciones, fechas).
- **Destino**: navegadores móviles (Android Chrome, iOS Safari), 360 a 430 px.

## Comprobación de la constitución
- Simple por defecto: solo nombre para crear hogar; el resto opcional. ✓
- Un modelo para todos: el selector hogar/personal se oculta con un solo miembro. ✓
- Autoalojado: config solo por `.env`, reglas de Firestore en el repo. ✓
- Capa de datos abstraída: la UI usa interfaces de `src/data/ports.ts`. ✓
- Estilo y español: tokens en `src/index.css`, textos en español. ✓

## Estructura
```
src/
  data/
    types.ts          # Entidades: Usuario, Hogar, Miembro, Invitación
    ports.ts          # Interfaces AuthService y HouseholdRepository
    firebase/         # Implementación con Firebase
    demo/             # Implementación en localStorage (sin Firebase)
    index.ts          # Elige backend según .env
  logic/              # Reglas puras (roles, invitaciones, fechas) + tests
  state/              # Contextos React: sesión, hogar, selector de ámbito
  components/         # Piezas de UI reutilizables
  screens/            # Pantallas
firestore.rules       # Reglas de seguridad
firebase.json         # Hosting + reglas
```

## Modelo de datos (Firestore)
- `users/{uid}`: `householdId` (o null).
- `households/{hid}`: `name`, `createdBy`, `createdAt`.
- `households/{hid}/members/{uid}`: `role` (`admin`|`member`), `displayName`, `avatar` (`{kind:'photo'|'initials'|'emoji', value}`), `color`, `note`, `joinedAt`, `inviteId?`.
- `invites/{inviteId}`: `householdId`, `householdName`, `createdBy`, `createdAt`, `expiresAt`, `revoked`.

Unirse: el usuario crea su propio documento de miembro con rol `member` indicando `inviteId`; las reglas comprueban que la invitación existe, es de ese hogar, no está anulada y no ha caducado.

## Decisiones
- **Modo demo**: si falta `VITE_FIREBASE_API_KEY` (o `VITE_DEMO=true`) se usa el backend demo. Permite probar la UI y hacer capturas sin Firebase.
- **Login**: `signInWithPopup`; si el navegador lo bloquea, cae a `signInWithRedirect`.
- **Mínimo un admin**: lo garantiza el cliente (no deja degradar ni salir al último admin). Las reglas impiden que un miembro se haga admin a sí mismo.
- **Instalación PWA**: requiere HTTPS, así que se prueba tras desplegar en Firebase Hosting; en la WiFi local (http) la app funciona pero no se instala.
