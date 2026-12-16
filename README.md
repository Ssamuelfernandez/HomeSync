# HomeSync

**La casa organizada, sin complicaciones.** HomeSync es una app web para llevar el día a día del hogar: tareas, calendario compartido, listas de la compra, menú semanal y notas rápidas. Sirve igual para una persona sola, un piso compartido o una familia.

<p align="center">
  <img src="docs/capturas/hoy.png" width="200" alt="Pantalla Hoy">
  <img src="docs/capturas/tareas.png" width="200" alt="Tareas">
  <img src="docs/capturas/menu.png" width="200" alt="Menú semanal">
  <img src="docs/capturas/lista.png" width="200" alt="Lista de la compra">
</p>

- **Es una PWA.** Se abre en el navegador y se instala en la pantalla de inicio del móvil, sin pasar por tiendas de apps.
- **Cada hogar es dueño de sus datos.** No hay un servidor central: cada hogar usa su propio proyecto de Firebase, con su cuenta de Google. Nadie más, tampoco quien mantiene este repositorio, puede ver tus datos.
- **Gratis para el uso de una casa.** Todo funciona en el plan gratuito de Firebase, sin tarjeta, sin servidor propio y sin Docker.

> [!NOTE]
> HomeSync está en desarrollo activo. Las funciones, las pantallas y esta documentación pueden cambiar entre versiones. Los cambios de cada versión se anotan en el [CHANGELOG](CHANGELOG.md), y la sección [Actualizar](#actualizar-a-una-versión-nueva) explica cómo traerlos a tu instalación.

## Índice

- [Qué incluye](#qué-incluye)
- [Probarlo en un minuto](#probarlo-en-un-minuto)
- [Instalarlo en tu hogar](#instalarlo-en-tu-hogar)
- [Actualizar a una versión nueva](#actualizar-a-una-versión-nueva)
- [Privacidad y seguridad](#privacidad-y-seguridad)
- [Desarrollo](#desarrollo)
- [Reportar fallos y proponer mejoras](#reportar-fallos-y-proponer-mejoras)

## Qué incluye

| Sección | Qué puedes hacer |
| --- | --- |
| **Hoy** | Resumen del día: planes, tareas pendientes, qué se come y notas fijadas. |
| **Tareas** | Tareas con responsable, fecha o "sin prisa", repetición y turnos rotativos. Todo es opcional. |
| **Calendario** | Agenda compartida con vista de semana y de mes, un color por persona y eventos que se repiten. |
| **Menú** | Comida y cena de la semana. Los ingredientes se pasan a una lista de la compra con un toque. |
| **Listas** | Varias listas de la compra, una por tienda, que se tachan en tiempo real. |
| **Notas** | Tablero de notas rápidas con colores. Las fijadas aparecen también en Hoy. |
| **Hogar** | Miembros con perfil, roles de admin y miembro, e invitaciones por enlace que caducan en 7 días. |

Además:

- **Hogar o Mío.** Cada tarea, lista, nota o evento es del hogar o solo tuyo. Un selector arriba cambia entre las dos vistas. Si vives solo, el selector no aparece.
- **Google Calendar, opcional.** Muestra tus eventos de Google junto a los de casa y copia los planes del hogar a tu Google Calendar, para recibir sus avisos en el móvil. Ver [docs/google-calendar.md](docs/google-calendar.md).
- **Sin notificaciones push, a propósito.** Requerirían el plan de pago de Firebase. Google Calendar cubre los avisos para quien los quiera.

## Probarlo en un minuto

Para ver la app sin configurar nada, usa el **modo demo**. Necesitas [Node.js](https://nodejs.org) 22 o superior.

```bash
git clone https://github.com/<usuario>/homesync.git
cd homesync
npm install
npm run dev
```

Abre http://localhost:5173 y pulsa **Entrar con Google**. Sin configuración de Firebase, la app entra con un usuario de prueba y guarda todo solo en ese navegador.

Para verla en el móvil, ábrela desde la dirección `Network` que muestra `npm run dev` (por ejemplo `http://192.168.1.50:5173`), con el móvil en la misma red WiFi que el ordenador.

## Instalarlo en tu hogar

Cada hogar tiene su propia copia del código (un *fork* en GitHub) y su propio proyecto de Firebase. La guía [docs/despliegue.md](docs/despliegue.md) lo explica paso a paso, sin necesidad de saber programar. La primera vez lleva alrededor de una hora.

En resumen:

1. Haz un fork de este repositorio.
2. Crea un proyecto de Firebase y activa Authentication (Google) y Firestore.
3. Copia `.env.example` a `.env.local` y rellena la configuración de tu proyecto.
4. Sube las reglas de seguridad y publica la web:
   ```bash
   npx firebase login
   npx firebase use --add
   npx firebase deploy --only firestore:rules
   npm run deploy
   ```
5. Abre `https://<tu-proyecto>.web.app` en el móvil, instálala e invita a los demás desde **Hogar → Crear enlace de invitación**.

## Actualizar a una versión nueva

HomeSync recibe mejoras y correcciones de forma periódica. Antes de actualizar, consulta el [CHANGELOG](CHANGELOG.md): cada versión indica qué cambia y si requiere algún paso adicional.

1. En tu fork de GitHub, pulsa **Sync fork → Update branch**.
2. Despliega la versión nueva:
   - **Automáticamente**, si configuraste la GitHub Action incluida (recomendado). Ver [docs/despliegue.md, paso 7](docs/despliegue.md#7-mantenerlo-al-día).
   - **A mano**, desde tu ordenador:
     ```bash
     git pull
     npm install
     npx firebase deploy --only firestore:rules
     npm run deploy
     ```

Sube siempre las reglas junto con la app: las funciones nuevas suelen necesitar reglas nuevas para poder guardar datos.

## Privacidad y seguridad

- Los datos viven en el proyecto de Firebase de cada hogar, bajo su propia cuenta de Google.
- Las [reglas de Firestore](firestore.rules) garantizan que solo los miembros de un hogar ven sus datos y que lo personal solo lo ve su dueño. Están cubiertas por tests contra el emulador.
- La configuración de Firebase que va en `.env.local` no es secreta (acaba dentro de la web publicada), pero aun así nunca se sube a git. Lo que protege los datos son las reglas.
- La conexión con Google Calendar es opcional, se activa por persona y funciona solo desde el navegador. HomeSync no guarda tus eventos de Google.

## Desarrollo

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo, accesible desde tu red local |
| `npm test` | Tests de la lógica de la app |
| `npm run test:rules` | Tests de las reglas de Firestore contra el emulador (necesita Java 21 o superior) |
| `npm run emulators` | Emuladores locales de Auth y Firestore |
| `npm run lint` | Revisión estática con oxlint |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run deploy` | Compila y publica en Firebase Hosting |

Para desarrollar sin tocar un proyecto real, arranca `npm run emulators` y usa en `.env.local`: `VITE_FIREBASE_EMULATORS=true`, `VITE_FIREBASE_API_KEY=demo` y `VITE_FIREBASE_PROJECT_ID=demo-homesync`.

### Estructura

```
src/
  data/          Capa de datos: tipos, interfaces y dos implementaciones
    firebase/    Firebase (Auth + Firestore)
    demo/        localStorage, para el modo demo (incluye un Google Calendar simulado)
  logic/         Reglas de negocio puras, con tests
  state/         Contextos de React: sesión, hogar, selector Hogar · Mío
  components/    Componentes de interfaz reutilizables
  screens/       Pantallas
firestore.rules  Reglas de seguridad
tests/           Tests de las reglas
docs/            Guías de instalación y de Google Calendar
specs/           Especificaciones de cada fase (Spec Kit)
.specify/        Principios del proyecto y plantillas de Spec Kit
.github/         Despliegue automático opcional (GitHub Actions)
```

La interfaz solo habla con las interfaces de `src/data/ports.ts`, nunca con Firebase directamente, así que el backend se puede sustituir sin reescribir las pantallas.

**Stack:** React 19, Vite, TypeScript, Tailwind CSS 4, React Router, Firebase y vite-plugin-pwa.

## Reportar fallos y proponer mejoras

Si algo no funciona o echas algo en falta, abre un [issue](../../issues) con:

- Qué estabas haciendo y qué esperabas que pasara.
- Qué pasó en realidad, con una captura si es posible.
- Dispositivo y navegador (por ejemplo, iPhone con Safari o Android con Chrome).

Las propuestas de mejora son bienvenidas, siempre que encajen con la idea del proyecto: una app sencilla, centrada en el hogar y sin finanzas.
