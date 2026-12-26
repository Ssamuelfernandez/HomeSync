# Changelog

Todos los cambios relevantes de HomeSync se anotan en este archivo, de la versión más reciente a la más antigua.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones siguen [Versionado Semántico](https://semver.org/lang/es/). Mientras la versión empiece por `0.`, el proyecto está en desarrollo activo y cualquier versión puede cambiar funciones o pantallas.

Cada versión indica, en **Al actualizar**, si hace falta algún paso además del habitual (*Sync fork* y desplegar app y reglas, ver el [README](README.md#actualizar-a-una-versión-nueva)).

## Sin publicar

### Añadido

- **Demo pública en GitHub Pages.** Un workflow nuevo publica la app en modo demo, con un hogar de ejemplo y sin registro, cada vez que cambia `main`. Se activa una vez en *Settings → Pages → Source: GitHub Actions* (ver [docs/demo.md](docs/demo.md)).
- La app puede servirse desde una subruta (`BASE_PATH`), algo que necesita GitHub Pages. En Firebase Hosting no cambia nada.
- Licencia MIT.

### Corregido

- El login con Google ya funciona en Safari de iPhone (antes mostraba *"missing initial state"*): cuando la app se sirve desde Firebase Hosting, el login pasa por su mismo dominio.

### Al actualizar

- El icono de la app ya instalada puede tardar en cambiar, y en iPhone no cambia solo. Para verlo, desinstálala y vuelve a instalarla: los datos no se pierden, están en Firebase.
- Paso nuevo, una sola vez: añade `https://<tu-proyecto>.web.app/__/auth/handler` como URI de redireccionamiento autorizado del cliente OAuth de Google (ver [paso 3.3.4 de la guía](docs/despliegue.md#33-activa-el-login-con-google)). Hazlo antes de desplegar la versión nueva, o el login con Google dará `redirect_uri_mismatch`.

### Cambiado

- **Despliegue automático más fácil de configurar.** La GitHub Action que publica en Firebase lee ahora toda la configuración de un solo secreto, `FIREBASE_CONFIG`: el bloque `firebaseConfig` pegado tal cual, en lugar de una variable por valor. Los datos del proyecto ya no se ven en el registro de la acción y, si falta algo, el mensaje dice qué es. Quien ya usa las variables no tiene que cambiar nada (ver el [paso 7 de la guía](docs/despliegue.md#7-mantenerlo-al-día)).
- **Diseño nuevo en toda la app.** Mismas funciones, más ordenadas:
  - **Hoy** enseña solo lo de hoy: cuánto queda por hacer, las tareas, la agenda con planes y comidas, lo que falta comprar y las notas fijadas.
  - La barra inferior tiene cuatro secciones, siempre con su nombre: Hoy, Agenda, Tareas y Listas. El botón **+** está al lado y, desde cualquier pantalla, añade una tarea, un plan, algo a la compra, un plato o una nota.
  - **Calendario** pasa a llamarse **Agenda** y ordena el día por horas. Se ve la semana; al tocar el nombre del mes se despliega el mes entero.
  - **Tareas** se filtra por persona, y lo hecho hoy se queda a la vista, tachado, hasta el día siguiente.
  - **Hogar** se abre tocando el nombre del hogar en Hoy. Ahí están también el perfil y **Google Calendar**, que antes tenía su botón en Calendario.
  - Cada cosa (tarea, plan, comida, compra o nota) tiene siempre el mismo color y el mismo icono, y las personas se reconocen por su avatar. Un solo verde para lo activo, textos con más contraste y botones más fáciles de acertar.
- **Logo nuevo:** una casa con el círculo de sincronización dentro, también en el icono de la app instalada.
- Se quita el eslogan de la pantalla de bienvenida y del README; ahora muestran el nombre de la app y una descripción de lo que hace.
- README renovado: portada, enlace a la demo, galería de capturas, decisiones de diseño, diagrama de arquitectura y roadmap.
- Documentación revisada: README con capturas de pantalla y estructura nueva, guía de instalación y de Google Calendar con un tono neutro, y este CHANGELOG.
- El usuario del modo demo tiene un nombre genérico.

## 0.1.0 - 2026-12-16

Primera versión utilizable.

### Añadido

- **Base del hogar.** Login con Google, creación del hogar, invitaciones por enlace que caducan en 7 días, perfiles con avatar y color, roles de admin y miembro, y selector Hogar · Mío.
- **Hoy.** Resumen del día con planes, tareas, comida y notas fijadas.
- **Tareas.** Responsable opcional, fecha o "sin prisa", repetición y turnos rotativos.
- **Listas de la compra.** Varias listas, una por tienda, con elementos que se tachan en tiempo real.
- **Calendario.** Eventos del hogar o personales, con vista de semana y de mes, colores por persona y repetición semanal, mensual o anual.
- **Menú semanal.** Comida y cena de cada día; los ingredientes se pasan a una lista de la compra.
- **Notas rápidas.** Tablero con colores, búsqueda y notas fijadas.
- **Google Calendar (opcional).** Ver los eventos de Google en HomeSync y copiar los planes del hogar a un calendario de Google.
- **Instalación por hogar.** Guía paso a paso y GitHub Action opcional que despliega al sincronizar el fork.
- **Modo demo.** Sin configuración de Firebase, la app funciona con datos guardados en el navegador.

### Al actualizar

Es la primera versión: sigue la [guía de instalación](docs/despliegue.md).
