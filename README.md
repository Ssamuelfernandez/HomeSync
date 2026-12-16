# HomeSync

App web para organizar el hogar: tareas, calendario, listas de la compra, menú semanal y notas. Funciona para una persona sola, un piso compartido o una familia. Es una PWA: se instala desde el navegador del móvil, sin tiendas de apps.

Cada hogar usa su propio proyecto de Firebase (gratis para un uso normal). No hace falta servidor ni Docker.

**¿Quieres montarlo en tu casa?** Sigue la guía paso a paso: [docs/despliegue.md](docs/despliegue.md) (fork, Firebase, despliegue y cómo mantenerlo al día con *Sync fork* y despliegue automático).

> Estado: **fase 5**. Login con Google, hogares con invitación por enlace, perfiles y roles, selector Hogar · Mío, pantalla "Hoy", listas de la compra por tienda, tareas con responsable, repetición y turnos opcionales, calendario compartido (eventos con colores por persona, vista de semana y de mes), menú semanal que pasa los ingredientes a una lista, notas rápidas (tablero con notas fijadas, también en Hoy) y **Google Calendar opcional** (ver tus eventos de Google y copiar los planes de casa a Google). No hay notificaciones push, a propósito: todo funciona en el plan gratuito de Firebase.

## Probarlo en 1 minuto (modo demo, sin Firebase)

Necesitas [Node.js](https://nodejs.org) 22 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Sin archivo `.env.local`, la app arranca en **modo demo**: el botón "Entrar con Google" te da un usuario de prueba y todo se guarda solo en ese navegador. Sirve para ver la interfaz.

### En el móvil, en la misma WiFi

`npm run dev` muestra también una dirección `Network`, por ejemplo `http://192.168.1.50:5173`. Ábrela en el móvil, conectado a la misma WiFi que el ordenador.

- En modo demo funciona directamente.
- Con Firebase, añade esa IP (sin el puerto) en *Authentication → Configuración → Dominios autorizados* para que funcione el login.
- Instalar la app en la pantalla de inicio requiere HTTPS, así que eso se prueba una vez desplegada (ver abajo).

## Configurar Firebase (una vez por hogar)

1. Entra en la [consola de Firebase](https://console.firebase.google.com) con tu cuenta de Google y pulsa **Crear un proyecto**. Ponle un nombre (por ejemplo `homesync-casa`). Google Analytics no hace falta.
2. **Añade una app web**: en la portada del proyecto, pulsa el icono `</>` (web). Ponle un nombre, marca *Configurar también Firebase Hosting* y copia solo los seis valores de `firebaseConfig`. El resto del asistente (`npm install firebase`, instalar la CLI, `firebase init`/`deploy`) sáltalo: la app ya lo trae. Explicado con detalle en [docs/despliegue.md, paso 3.2](docs/despliegue.md#32-registra-la-app-web-y-copia-su-configuración).
3. **Activa el login con Google**: *Compilación → Authentication → Comenzar → Método de acceso → Google → Habilitar*. Elige tu correo de asistencia y guarda.
4. **Crea la base de datos**: *Compilación → Firestore Database → Crear base de datos*. Edición estándar, ubicación cercana (por ejemplo `europe-southwest1`, Madrid) y empieza en **modo de producción**. Las reglas de verdad las subes tú en el paso 6.
5. **Rellena el `.env.local`**:
   ```bash
   cp .env.example .env.local
   ```
   y pega cada valor de `firebaseConfig` en su variable (`apiKey` va en `VITE_FIREBASE_API_KEY`, y así con el resto).
6. **Sube las reglas de seguridad** con la CLI de Firebase (ya viene en el proyecto):
   ```bash
   npx firebase login
   npx firebase use --add        # elige tu proyecto y ponle el alias "default"
   npx firebase deploy --only firestore:rules
   ```

Ahora `npm run dev` ya usa tu Firebase: el login es real y los datos se comparten entre dispositivos.

## Publicarlo en internet (Firebase Hosting)

```bash
npm run deploy
```

Compila la app y la sube a `https://<tu-proyecto>.web.app`. Abre esa dirección en el móvil y usa *Añadir a pantalla de inicio* (iPhone: botón Compartir; Android: menú ⋮ → *Instalar aplicación*).

Para invitar a alguien: sección **Hogar → Crear enlace de invitación** y compártelo por WhatsApp. El enlace caduca en 7 días y se puede anular.

## Actualizar a una versión nueva

Cuando bajes cambios (por ejemplo, una fase nueva), vuelve a subir las reglas y la app, porque las reglas nuevas permiten guardar lo nuevo (listas, tareas, eventos, menú, notas…):

```bash
npm install
npx firebase deploy --only firestore:rules
npm run deploy
```

## Google Calendar (opcional)

Activa la *Google Calendar API* en tu proyecto, pon `VITE_GOOGLE_CALENDAR=true` en `.env.local` y despliega. Cada persona lo conecta desde **Calendario → botón de Google**. Detalles y límites en [docs/google-calendar.md](docs/google-calendar.md).

## Para tu propio hogar (fork)

Cada hogar hace un fork de este repositorio y sigue los pasos de arriba con su propia cuenta de Google. La configuración vive solo en `.env.local`, que nunca se sube a git, así que el código es el mismo para todos. La guía completa, con la GitHub Action que despliega sola al pulsar *Sync fork*, está en [docs/despliegue.md](docs/despliegue.md).

## Desarrollo

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo, accesible en tu red local |
| `npm test` | Tests de la lógica (roles, invitaciones, fechas, tareas, listas, calendario, menú, notas, Google Calendar) |
| `npm run test:rules` | Tests de las reglas de Firestore contra el emulador (necesita Java 21+) |
| `npm run emulators` | Emuladores locales de Auth y Firestore |
| `npm run build` | Compila para producción en `dist/` |
| `npm run deploy` | Compila y despliega en Firebase Hosting |
| `npm run lint` | Revisa el código con oxlint |

Para desarrollar sin tocar tu proyecto real, arranca `npm run emulators` y usa en `.env.local`: `VITE_FIREBASE_EMULATORS=true`, `VITE_FIREBASE_API_KEY=demo` y `VITE_FIREBASE_PROJECT_ID=demo-homesync`.

### Estructura

```
src/
  data/          Capa de datos: tipos, interfaces y dos implementaciones
    firebase/    Firebase (Auth + Firestore)
    demo/        localStorage, para el modo demo (también un Google Calendar de mentira)
  logic/         Reglas puras (roles, invitaciones, fechas, tareas, listas, calendario, notas, Google Calendar) con tests
  state/         Contextos de React: sesión, hogar, selector Hogar · Mío
  components/    Piezas de interfaz reutilizables
  screens/       Pantallas
firestore.rules  Reglas de seguridad
tests/           Tests de las reglas
specs/           Specs de cada fase (Spec Kit)
docs/            Guías: despliegue en tu casa y Google Calendar
.github/         Despliegue automático opcional (GitHub Actions)
.specify/        Constitución y plantillas de Spec Kit
```

La interfaz solo habla con las interfaces de `src/data/ports.ts`, nunca con Firebase directamente. Así se puede cambiar de backend sin reescribir pantallas.

Stack: React 19, Vite 8, TypeScript, Tailwind CSS 4, React Router, Firebase, vite-plugin-pwa. Fuente Inter.
