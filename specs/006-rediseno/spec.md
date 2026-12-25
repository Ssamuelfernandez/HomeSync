# Spec de la fase 6: rediseño

**Carpeta**: `specs/006-rediseno` | **Creada**: 2026-12-25 | **Estado**: Diseño aprobado

Un repaso visual a toda la app para que quede más ordenada, más pulida y más fácil de entender de un vistazo, con un logo nuevo. No cambia lo que la app sabe hacer ni los datos que guarda.

## Qué se quería arreglar
- Demasiados selectores apilados: el calendario tenía tres filas de botones antes del contenido.
- Hoy mezclaba el saludo, una tira de días, los planes y las tareas, sin decir qué importa.
- El "+" flotaba encima del contenido y tapaba a los responsables de las tareas.
- Los textos secundarios se leían mal sobre el fondo marfil.

## Historias de usuario

### 1. Saber cómo va el día al abrir la app (P1)
**Se acepta si**:
1. Hoy enseña solo lo de hoy, empezando por una tarjeta que dice cuánto queda y cuánto va hecho.
2. Debajo salen las tareas, la agenda del día (planes y comidas), lo que falta comprar y las notas fijadas.
3. Una tarea hecha hoy sigue en su sitio, tachada, hasta el día siguiente.

### 2. Orientarme sin pensar (P1)
**Se acepta si**:
1. La barra inferior tiene cuatro secciones, siempre con su nombre: Hoy, Agenda, Tareas y Listas.
2. Agenda y Menú, y Compra y Notas, se cambian tocando el propio título.
3. El selector Hogar · Mío está siempre en el mismo sitio, arriba a la derecha. Si vivo solo, no aparece.
4. El hogar, el perfil y los ajustes se abren tocando el nombre del hogar en Hoy.

### 3. Añadir cualquier cosa desde cualquier sitio (P1)
**Se acepta si**:
1. El "+" está junto a la barra inferior, no encima del contenido.
2. Ofrece tarea, plan, compra, plato y nota, cada cosa con su color y su icono.
3. En Agenda propone el día que estoy mirando; dentro de una lista, esa lista.
4. Al guardar, un aviso me deja ir a verlo.

### 4. Reconocer cada cosa por su color (P2)
**Se acepta si**:
1. Tareas, planes, comidas, compra y notas tienen siempre el mismo icono y el mismo pastel.
2. Las personas se reconocen por su avatar.
3. En el calendario, los puntos distinguen tareas (verde) y planes (azul).

### 5. Un logo propio (P2)
Una casa con el círculo de sincronización dentro.

**Se acepta si**:
1. Se usa en la app, en la pestaña del navegador y en el icono instalado.
2. En Android el icono se adapta a la forma que use cada móvil sin recortarse.

## Requisitos clave
- **R-01**: Un solo color fuerte, verde salvia oscuro (`#4F6453`), para lo activo y lo principal.
- **R-02**: El texto cumple un contraste de 4,5:1 sobre su fondo.
- **R-03**: Lo que se toca mide unos 44 px, siempre que quepa (los días del calendario son algo más estrechos).
- **R-04**: Funciona de 320 a 430 px de ancho sin desbordarse.
- **R-05**: No cambian las rutas, los datos ni las reglas de Firestore.

## Fuera de esta fase
Tema oscuro, diseño específico para pantallas grandes.
