# Constitución de HomeSync

HomeSync es una app web para organizar el hogar: tareas, agenda, listas de la compra, menú semanal y notas. Es un proyecto personal y de código abierto, pensado para hogares que quieren organizarse sin depender de un servicio de terceros. No es un producto comercial.

## Principios

### I. Hogar primero, sin finanzas
La app trata solo la organización del hogar. No incluye gastos, deudas ni pagos. Cada función nueva debe responder a "¿esto ayuda a llevar la casa?".

### II. Simple por defecto, potente si se quiere
Lo básico funciona sin configurar nada. Las opciones avanzadas (asignar, repetir, rotar, prioridades) son siempre opcionales y no estorban si no se usan. Una tarea puede ser "sin prisa". Nada de muros de avisos ni de puntos competitivos.

### III. Un modelo para todos los hogares
El mismo modelo sirve para una persona sola, un piso compartido o una familia. Si el hogar tiene una sola persona, la interfaz oculta lo que solo tiene sentido en grupo (por ejemplo, el selector hogar/personal).

### IV. Hogar o personal
Cada elemento (tarea, lista, nota, evento) es del hogar o personal ("solo mío"). Lo personal solo lo ve su dueño. Un selector arriba cambia entre ambas vistas.

### V. Roles sencillos
Hay dos roles: admin y miembro. Cada hogar decide quién es admin (todos en un piso compartido, solo los padres en una familia). Los admins gestionan miembros, invitaciones y ajustes del hogar.

### VI. Cada hogar se aloja a sí mismo
No hay servidor central. Cada hogar hace un fork del repositorio y usa su propia cuenta de Google y su propio proyecto de Firebase. La configuración vive solo en `.env` (nunca en el código). No hace falta Docker ni servidor propio. El README explica cómo ponerlo en marcha paso a paso.

### VII. Móvil primero, PWA
Es una PWA instalable desde el navegador; no hay APK ni app nativa. Se diseña primero para el móvil (pantallas de 360 a 430 px) y luego se adapta a pantallas grandes.

### VIII. Estilo tranquilo
Estética minimalista y neutra en tonos pastel:
- Fondo marfil/arena (`#F4EFE8`, `#C9BDAF`), tarjetas blancas redondeadas.
- Un solo color fuerte, verde salvia oscuro (`#4F6453`), para lo activo y lo principal. Nada de negro en los botones.
- Un pastel y un icono por clase de cosa: tareas (verde), planes (azul), comidas (melocotón), compra (amarillo) y notas (lila).
- Un color pastel por miembro del hogar, en su avatar.
- Fuente Inter. Navegación inferior flotante en forma de píldora, siempre con el nombre de cada sección, y el botón "+" a su lado.
- Días en píldoras, con puntos que indican si hay tareas o planes.
- Una idea por pantalla: como mucho un selector antes del contenido.
- Texto con contraste de 4,5:1 o más, y zonas táctiles de unos 44 px siempre que quepan.
- La interfaz está en español.

## Stack y arquitectura

- **Frontend**: React + Vite + TypeScript + Tailwind CSS, como PWA.
- **Backend**: Firebase (Auth con Google, Firestore, Hosting), en el plan gratuito. Sin notificaciones push ni Cloud Functions: no queremos complicarnos.
- **Capa de datos abstraída**: los componentes no llaman a Firebase directamente. Hablan con repositorios/servicios con interfaces propias, para poder cambiar de backend en el futuro sin reescribir la UI.
- **Seguridad**: las reglas de Firestore garantizan que solo los miembros de un hogar ven sus datos y que lo personal solo lo ve su dueño. Las reglas se versionan en el repo.
- Dependencias: pocas y conocidas. Antes de añadir una librería, valorar si de verdad hace falta.

## Forma de trabajar

- Spec Kit, en versión ligera: una spec corta y de usuario por fase, que aprueba quien mantiene el proyecto. El plan y las tareas se generan sin revisión previa; cada PR se valida probándolo.
- Cada fase llega en un PR que se puede probar en local con `npm run dev`, también desde el móvil en la misma WiFi.
- El README siempre explica cómo ejecutarlo en local y cómo configurar Firebase.
- Se prioriza que funcione y sea fácil de leer sobre la perfección. Tests en la lógica que importa (permisos, datos), no por cubrir números.

## Gobierno

Esta constitución manda sobre las specs y los planes. Cambiarla requiere la aprobación de quien mantiene el proyecto y subir la versión.

**Versión**: 1.2.0 | **Ratificada**: 2026-12-16 | **Última modificación**: 2026-12-25 (estilo del rediseño)
