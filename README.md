<p align="center">
  <img src="docs/capturas/portada.png" alt="HomeSync en el móvil: agenda, pantalla Hoy y notas" width="100%">
</p>

<h1 align="center">HomeSync</h1>

<p align="center">
  App web para organizar el hogar: tareas, agenda, menú, listas de la compra y notas,<br>
  compartidos con quien vives o solo para ti.
</p>

<p align="center">
  <a href="https://ssamuelfernandez.github.io/HomeSync/"><strong>Probar la demo</strong></a> ·
  <a href="docs/despliegue.md">Instalarlo en tu hogar</a> ·
  <a href="CHANGELOG.md">Novedades</a>
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-estricto-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-PWA-646CFF?logo=vite&logoColor=white">
  <img alt="Firebase" src="https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?logo=firebase&logoColor=black">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-4F6453">
  <img alt="Estado: en evolución" src="https://img.shields.io/badge/estado-en%20evoluci%C3%B3n-C9BDAF">
</p>

---

HomeSync es una **app web instalable (PWA)** para organizar el día a día de una casa. Nace de una idea sencilla: las apps de "familia" suelen estar pensadas para padres con hijos, y las de tareas, para el trabajo. HomeSync busca el punto medio: **simple por defecto**, igual de útil para una persona sola, un piso compartido o una familia, y sin meterse en finanzas.

> **Pruébala en 10 segundos.** La [demo pública](https://ssamuelfernandez.github.io/HomeSync/) abre un hogar de ejemplo con tres personas. No hay registro y lo que cambies se queda solo en tu navegador.

## Índice

- [Lo que hace](#lo-que-hace)
- [Capturas](#capturas)
- [Decisiones de diseño](#decisiones-de-diseño)
- [Arquitectura](#arquitectura)
- [Calidad](#calidad)
- [Ejecutarlo en local](#ejecutarlo-en-local)
- [Instalarlo en tu hogar](#instalarlo-en-tu-hogar)
- [Roadmap](#roadmap)
- [Estructura del código](#estructura-del-código)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

## Lo que hace

| | |
| --- | --- |
| **Hoy** | Cómo va el día: qué queda por hacer, planes, comidas, qué falta comprar y las notas fijadas. |
| **Tareas** | Responsable opcional, fecha o "sin prisa", repetición y **turnos rotativos** que avanzan solos al completar. |
| **Agenda** | El día ordenado por horas, con planes, comidas y tareas. Vista de semana o de mes y planes que se repiten. |
| **Menú semanal** | Comida y cena de cada día. Los ingredientes de la semana pasan a la lista de la compra **con un toque**. |
| **Listas** | Varias listas, una por tienda, que se tachan **en tiempo real** entre móviles. |
| **Notas** | Tablero de notas rápidas con colores. Las fijadas aparecen también en Hoy. |
| **Añadir** | Un botón **+** siempre a mano para apuntar cualquier cosa desde cualquier pantalla. |
| **Hogar** | Perfiles, roles de admin y miembro, e invitaciones por enlace que caducan en 7 días. |

Y en todo:

- **Hogar · Mío.** Cada tarea, plan, lista o nota es del hogar o solo tuya. Un selector cambia de vista. Si vives solo, no aparece.
- **Google Calendar, opcional.** Muestra tus eventos de Google junto a los de casa y copia los planes del hogar a tu calendario, para recibir sus avisos. Ver [docs/google-calendar.md](docs/google-calendar.md).

## Capturas

<p align="center">
  <img src="docs/capturas/hoy.png" width="24%" alt="Hoy">
  <img src="docs/capturas/tareas.png" width="24%" alt="Tareas con turnos">
  <img src="docs/capturas/agenda.png" width="24%" alt="Agenda del día">
  <img src="docs/capturas/menu.png" width="24%" alt="Menú semanal">
</p>
<p align="center">
  <img src="docs/capturas/listas.png" width="24%" alt="Listas de la compra">
  <img src="docs/capturas/notas.png" width="24%" alt="Notas rápidas">
  <img src="docs/capturas/anadir.png" width="24%" alt="Botón para añadir cualquier cosa">
  <img src="docs/capturas/hogar.png" width="24%" alt="Miembros y ajustes del hogar">
</p>

## Decisiones de diseño

Algunas decisiones que dan forma al proyecto, y lo que se gana y se pierde con cada una:

| Decisión | Por qué | El coste |
| --- | --- | --- |
| **PWA en lugar de app nativa** | Una sola base de código, se instala desde el navegador y se actualiza sin tiendas. | Sin widgets nativos y con las limitaciones de iOS para las PWA. |
| **Cada hogar en su propio Firebase** | No hay servidor central ni datos de terceros: cada casa es dueña de los suyos, y el plan gratuito sobra. | Instalarlo lleva un rato. Por eso hay una [guía paso a paso](docs/despliegue.md) para quien no programa. |
| **Sin backend propio** | Las [reglas de Firestore](firestore.rules) son la lógica de servidor: quién ve y quién edita qué. | Las reglas tienen que ser exhaustivas, así que están cubiertas por tests. |
| **Sin notificaciones push** | Requerirían Cloud Functions y el plan de pago. | Los avisos se delegan en Google Calendar, para quien los quiera. |
| **Todo opcional** | Responsable, fecha, repetición y turnos son opcionales. Una tarea puede ser "sin prisa". | Más estados posibles que probar en la lógica de tareas. |
| **Modo demo integrado** | Sin configuración, la app funciona con datos en el navegador: sirve para desarrollar, hacer capturas y para la demo pública. | Mantener dos implementaciones de la capa de datos. |

El estilo visual (fondo marfil, tarjetas blancas redondeadas, un solo verde salvia para lo importante) busca que la app se sienta tranquila, más cerca de una libreta de casa que de una herramienta de productividad. Cada clase de cosa tiene siempre su pastel y su icono: verde para las tareas, azul para los planes, melocotón para las comidas, amarillo para la compra y lila para las notas.

## Arquitectura

```mermaid
flowchart LR
  subgraph Navegador["Navegador / PWA instalada"]
    UI["Pantallas React"] --> State["Estado<br/>(contextos)"]
    State --> Ports["Puertos<br/>src/data/ports.ts"]
    Logic["Lógica pura<br/>src/logic"] -.-> UI
    Ports --> Demo["Adaptador demo<br/>localStorage"]
    Ports --> Fb["Adaptador Firebase"]
    SW["Service worker<br/>(offline y actualizaciones)"]
  end
  Fb --> Auth["Firebase Auth<br/>(Google)"]
  Fb --> FS[("Firestore<br/>+ reglas de seguridad")]
  UI -. opcional .-> GCal["Google Calendar API"]
```

- **Puertos y adaptadores.** La interfaz solo conoce las interfaces de [`src/data/ports.ts`](src/data/ports.ts). Hay dos implementaciones: Firebase (Auth + Firestore, en tiempo real) y demo (localStorage). Cambiar de backend no obliga a reescribir pantallas.
- **Lógica de negocio pura.** Turnos, repeticiones, agrupación de tareas, menú o sincronización con Google viven en [`src/logic`](src/logic), sin React ni Firebase, y se prueban de forma aislada.
- **Seguridad en las reglas.** Solo los miembros de un hogar leen sus datos, lo personal solo lo ve su dueño y las invitaciones caducan. Todo se valida en [`firestore.rules`](firestore.rules).
- **Carga bajo demanda.** Firebase (unos 550 kB) solo se descarga si la app está configurada para usarlo.

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Firebase (Auth y Firestore), vite-plugin-pwa (Workbox), Vitest y oxlint.

## Calidad

- **Tests de lógica** con Vitest: turnos, repeticiones, calendario, notas y sincronización con Google.
- **Tests de las reglas de seguridad** contra el emulador de Firestore: más de 50 casos que comprueban quién puede leer y escribir cada cosa.
- **Lint** con oxlint y TypeScript en modo estricto.
- **CI/CD con GitHub Actions:** la demo pública se publica sola en GitHub Pages y cada hogar puede desplegar su copia en Firebase al sincronizar su fork.
- **Proceso por fases con especificaciones.** Cada bloque de funciones empezó con una especificación breve ([`specs/`](specs)) y unos principios comunes ([constitución](.specify/memory/constitution.md)), siguiendo [Spec Kit](https://github.com/github/spec-kit).

## Ejecutarlo en local

Necesitas [Node.js](https://nodejs.org) 22 o superior.

```bash
git clone https://github.com/Ssamuelfernandez/HomeSync.git
cd HomeSync
npm install
npm run dev
```

Abre http://localhost:5173 y pulsa **Entrar con Google**. Sin configuración de Firebase, la app entra en modo demo con un usuario de prueba y guarda todo solo en ese navegador. Para verla en el móvil, usa la dirección `Network` que muestra `npm run dev`, con el móvil en la misma red WiFi.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo, accesible desde tu red local |
| `npm test` | Tests de la lógica de la app |
| `npm run test:rules` | Tests de las reglas de Firestore contra el emulador (necesita Java 21 o superior) |
| `npm run emulators` | Emuladores locales de Auth y Firestore |
| `npm run lint` | Revisión estática con oxlint |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run deploy` | Compila y publica en Firebase Hosting |

Para desarrollar contra los emuladores en lugar de un proyecto real, arranca `npm run emulators` y usa en `.env.local`: `VITE_FIREBASE_EMULATORS=true`, `VITE_FIREBASE_API_KEY=demo` y `VITE_FIREBASE_PROJECT_ID=demo-homesync`.

## Instalarlo en tu hogar

Cada hogar tiene su propia copia del código (un *fork*) y su propio proyecto de Firebase, en el plan gratuito. La guía [docs/despliegue.md](docs/despliegue.md) lo explica paso a paso, sin necesidad de saber programar. La primera vez lleva alrededor de una hora.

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
5. Abre `https://<tu-proyecto>.web.app` en el móvil, instálala e invita a los demás desde **Hogar → Invitar a alguien** (Hogar se abre tocando el nombre del hogar en Hoy).

### Actualizar a una versión nueva

Consulta antes el [CHANGELOG](CHANGELOG.md): cada versión indica qué cambia y si requiere algún paso adicional.

1. En tu fork de GitHub, pulsa **Sync fork → Update branch**.
2. Despliega la versión nueva, automáticamente con la GitHub Action incluida ([paso 7 de la guía](docs/despliegue.md#7-mantenerlo-al-día)) o a mano:
   ```bash
   git pull
   npm install
   npx firebase deploy --only firestore:rules
   npm run deploy
   ```

Sube siempre las reglas junto con la app: las funciones nuevas suelen necesitar reglas nuevas.

### Privacidad

- Los datos viven en el proyecto de Firebase de cada hogar, bajo su propia cuenta de Google. Nadie más, tampoco quien mantiene este repositorio, puede verlos.
- La configuración de Firebase de `.env.local` no es secreta (acaba dentro de la web publicada), pero nunca se sube a git. Lo que protege los datos son las reglas.
- Google Calendar es opcional, se activa por persona y funciona solo desde el navegador. HomeSync no guarda tus eventos de Google.

## Roadmap

HomeSync está en **desarrollo activo**: las funciones y las pantallas pueden cambiar entre versiones. Estas son las ideas en estudio, sin fechas:

- [x] Hogar, miembros, roles e invitaciones
- [x] Tareas con repetición y turnos
- [x] Listas de la compra en tiempo real
- [x] Calendario compartido y menú semanal
- [x] Notas rápidas
- [x] Google Calendar opcional y guía de instalación
- [x] Demo pública
- [x] Rediseño de toda la app y logo nuevo
- [ ] Planes de varios días y repeticiones con fecha de fin
- [ ] Historial de lo hecho en casa
- [ ] Recetas reutilizables en el menú
- [ ] Tema oscuro
- [ ] Interfaz en inglés

¿Echas algo en falta? Abre un [issue](../../issues).

## Estructura del código

```
src/
  data/          Capa de datos: tipos, puertos y dos implementaciones
    firebase/    Firebase (Auth + Firestore)
    demo/        localStorage, para el modo demo (incluye datos de ejemplo y un Google Calendar simulado)
  logic/         Reglas de negocio puras, con tests
  state/         Contextos de React: sesión, hogar, selector Hogar · Mío
  components/    Componentes de interfaz reutilizables
  screens/       Pantallas
firestore.rules  Reglas de seguridad
tests/           Tests de las reglas
docs/            Guías: instalación, Google Calendar y demo pública
specs/           Especificaciones de cada fase (Spec Kit)
.specify/        Principios del proyecto y plantillas de Spec Kit
.github/         GitHub Actions: demo en Pages y despliegue opcional a Firebase
```

## Contribuir

Los fallos y las propuestas son bienvenidos. Si algo no funciona, abre un [issue](../../issues) con qué estabas haciendo, qué esperabas que pasara, qué pasó (con una captura si es posible) y tu dispositivo y navegador.

Las propuestas encajan mejor cuando siguen la idea del proyecto: una app sencilla, centrada en el hogar y sin finanzas.

## Licencia

[MIT](LICENSE). Puedes usar, copiar y modificar HomeSync libremente, también en tu propio hogar.
