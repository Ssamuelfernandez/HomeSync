# Spec de la fase 3: calendario compartido y menú semanal

**Carpeta**: `specs/003-calendario-y-menu` | **Creada**: 2026-12-16 | **Estado**: En marcha (base primero, se ajusta probando el PR)

Esta fase junta en un sitio lo que pasa en casa cada día (citas, planes y tareas con fecha) y qué se come. La sincronización con Google Calendar queda para la fase 5.

## Historias de usuario

### 1. Ver la semana de un vistazo (P1)
Abro el calendario y veo qué hay cada día y de quién es, sin tener que entrar en cada día.

**Se acepta si**:
1. Las píldoras de los días son más grandes y muestran puntos con el color de cada miembro por sus eventos, y un aro si hay tareas.
2. Puedo cambiar entre semana y mes; en el mes también veo los puntos.
3. Al elegir un día veo su agenda: eventos (con hora o "todo el día"), tareas con fecha y lo que se come.

### 2. Apuntar un evento (P1)
Apunto "Dentista Lucía, jueves 17:30" con un título y un día. Lo demás es opcional.

**Se acepta si**:
1. Con solo título se crea para el día elegido, todo el día.
2. Opcional: hora de inicio y fin, quién va (uno, varios o todo el hogar), repetir cada semana, mes o año (cumpleaños), y una nota.
3. El evento lleva el color de quien va; si es de todos, el verde del hogar.
4. Puedo editarlo o borrarlo.

### 3. Hogar o personal (P1)
**Se acepta si**:
1. Un evento puede ser "solo mío"; nadie más lo ve.
2. En la vista Mío veo mis eventos personales y los del hogar donde voy yo.
3. Si vivo solo, no aparece nada de esto.

### 4. Menú semanal (P1)
Decidimos qué comemos y cenamos cada día de la semana.

**Se acepta si**:
1. Veo la semana con comida y cena de cada día y paso de semana con flechas.
2. Apunto un plato con nombre; los ingredientes y quién cocina son opcionales.
3. Si escribo un plato que ya hicimos en las últimas semanas, me sugiere el nombre y sus ingredientes.
4. Los cambios de otros se ven sin recargar.

### 5. Del menú a la compra (P1)
**Se acepta si**:
1. Un botón junta los ingredientes de la semana (desde hoy) sin repetirlos.
2. Elijo a qué lista van y puedo quitar los que ya tengo.
3. No se duplica lo que ya está pendiente en la lista; lo tachado vuelve a pendiente.

### 6. Todo en Hoy (P2)
**Se acepta si**:
1. Las píldoras de Hoy muestran también los eventos.
2. La sección Calendario muestra los eventos del día elegido y la sección Comida su comida y cena.
3. El botón "+" deja añadir un evento para el día elegido.

## Requisitos clave
- **R-01**: Solo los miembros ven los eventos del hogar y el menú; los eventos personales solo su dueño (reglas con tests).
- **R-02**: Cualquier miembro crea, edita y borra eventos del hogar y el menú.
- **R-03**: Sigue funcionando el modo demo sin Firebase.

## Entidades
- **Evento**: título, ámbito, dueño, día, hora de inicio y fin opcionales, quién va (lista de miembros, vacía = todos), repetición opcional, nota.
- **Comida del menú**: día, momento (comida o cena), plato, ingredientes, quién cocina (opcional).

## Fuera de esta fase
Sincronización con Google Calendar, eventos de varios días, avisos, desayunos y meriendas, recetas.
