# Spec de la fase 2: listas de la compra y tareas

**Carpeta**: `specs/002-listas-y-tareas` | **Creada**: 2026-12-16 | **Estado**: En marcha (Samuel prefiere ajustar sobre una base ya hecha)

Esta fase trae las dos cosas que más se usan en casa: las listas de la compra y las tareas. Las dos siguen la regla de la constitución: lo básico funciona sin configurar nada y lo avanzado es opcional.

## Historias de usuario

### 1. Listas de la compra por tienda (P1)
Tengo varias listas (por ejemplo "Mercadona", "Farmacia", "Ferretería"). Apunto cosas y, cuando estoy comprando, las voy tachando. Si alguien de casa tacha algo, lo veo al momento.

**Se acepta si**:
1. Puedo crear una lista con solo un nombre; la tienda o el lugar es opcional.
2. Añado artículos escribiendo y pulsando Intro, uno detrás de otro.
3. Al tocar un artículo se tacha y baja a "En el carro"; al tocarlo otra vez vuelve.
4. Los cambios de otros miembros aparecen sin recargar.
5. Si apunto algo que ya está pendiente, no se duplica; si ya estaba tachado, vuelve a pendiente.
6. Puedo vaciar lo tachado de una vez, editar o borrar un artículo, y renombrar o borrar la lista.
7. En listas del hogar veo, con el color de cada uno, quién apuntó cada cosa.

### 2. Tareas sencillas (P1)
Apunto una tarea con solo un título. Si quiero, le pongo fecha, responsable o la marco "sin prisa".

**Se acepta si**:
1. Puedo crear una tarea con solo el título (por defecto, para hoy).
2. Fecha opcional: hoy, mañana, otro día o "sin prisa" (sin fecha).
3. Responsable opcional: cualquiera del hogar o nadie.
4. Al marcarla como hecha, se tacha; puedo desmarcarla.
5. La pantalla Tareas agrupa en Atrasadas, Hoy, Próximas, Sin prisa y Hechas.
6. En la vista Hogar puedo filtrar "Para mí".

### 3. Repetición y turnos (P2)
Algunas tareas se repiten (sacar la basura cada día, baño cada semana) y en un piso compartido van por turnos.

**Se acepta si**:
1. Puedo repetir una tarea cada N días, semanas o meses.
2. Al hacerla, pasa a la siguiente fecha (sin perder el día de la semana) y recuerda quién la hizo la última vez y cuándo.
3. Puedo activar turnos entre varios miembros: al hacerla, pasa al siguiente.
4. Si me equivoco al marcarla, puedo deshacer.

### 4. Hogar o personal (P1)
Cada lista y cada tarea es del hogar o "solo mía". Lo personal solo lo veo yo.

**Se acepta si**:
1. Lo nuevo se crea en la vista en la que estoy (Hogar o Mío), y lo puedo cambiar al crearlo.
2. En la vista Mío veo mis cosas personales y las tareas del hogar que me tocan.
3. Si vivo solo, no aparece nada de esto: todo es del hogar.

### 5. Todo en la pantalla Hoy (P2)
Al abrir la app veo lo que toca hoy y cómo van las listas.

**Se acepta si**:
1. La sección Tareas muestra las del día elegido; hoy incluye las atrasadas.
2. Las píldoras de días muestran puntos según las tareas de ese día (también las repetidas futuras).
3. Si hay tareas sin prisa, aparece un recordatorio discreto.
4. Una sección Compra muestra mis listas con lo que falta en cada una.
5. El botón "+" deja añadir una tarea para el día elegido o algo a una lista.

## Casos límite
- Alguien sale del hogar: sus tareas quedan sin responsable a ojos de los demás, y los turnos le saltan.
- Una tarea repetida que lleva días atrasada: al hacerla, salta a la siguiente fecha futura, no a una pasada.
- Sin conexión: se puede tachar y apuntar; se sincroniza al volver.

## Requisitos clave
- **R-01**: Solo los miembros ven las listas y tareas del hogar; las personales solo su dueño (reglas de Firestore con tests).
- **R-02**: Cualquier miembro puede crear, editar, completar y borrar lo del hogar (piso de confianza).
- **R-03**: Sigue funcionando el modo demo sin Firebase.

## Entidades
- **Lista**: nombre, tienda opcional, ámbito (hogar o personal), dueño.
- **Artículo**: texto, tachado o no, quién lo apuntó y quién lo tachó.
- **Tarea**: título, ámbito, dueño, fecha opcional, responsable opcional, repetición opcional (cada N días, semanas o meses), turnos opcionales (lista de miembros), hecha o no, última vez que se hizo y quién.

## Criterios de éxito
- Apuntar 5 cosas en una lista lleva menos de 20 segundos.
- Crear una tarea simple lleva 2 toques más el título.
- Lo que tacha una persona lo ve la otra en menos de 2 segundos.

## Fuera de esta fase
Avisos push, prioridades, subtareas, categorías de productos, menú a lista, calendario y sincronización con Google.
