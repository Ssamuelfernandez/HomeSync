# Plan de implementación: fase 3, calendario y menú semanal

**Spec**: [spec.md](./spec.md) | **Fecha**: 2026-12-16

## Resumen
Eventos del hogar o personales con color por persona, vista de semana (píldoras grandes con indicadores) y de mes, agenda del día con eventos, tareas y comidas. Menú semanal de comida y cena, con sugerencias de platos ya hechos y un botón que pasa los ingredientes a una lista.

## Comprobación de la constitución
- Simple por defecto: evento con solo título (todo el día, del día elegido); plato con solo nombre. Hora, personas, repetición, nota, ingredientes y cocinero son opcionales. ✓
- Hogar o personal: eventos con `scope` + `ownerId`, como tareas y listas. El menú es siempre del hogar (ver decisiones). ✓
- Un modelo para todos: con una sola persona no se ven "Quién va", "Quién cocina" ni "Solo para mí". ✓
- Capa de datos abstraída: `EventRepository` y `MealRepository` en `src/data/ports.ts`, con versión Firebase y demo. ✓
- Sin dependencias nuevas. ✓

## Modelo de datos (Firestore)
- `households/{hid}/events/{id}`: `title`, `scope`, `ownerId`, `createdAt`, `date` (`yyyy-mm-dd`), `start` y `end` (`HH:MM` o null), `who` (uids; vacío = todos), `repeat` (`week` | `month` | `year` | null), `note`.
- `households/{hid}/meals/{date}_{slot}`: `date`, `slot` (`lunch` | `dinner`), `dish`, `ingredients` (texto), `cook` (uid o null), `updatedBy`, `updatedAt`.

## Decisiones
- **Repeticiones de eventos** sin fecha de fin y sin excepciones: borrar un evento repetido borra todas. Mes y año caen el último día si el mes no tiene ese día (31, 29 de febrero).
- **Color**: el de la persona que va; con varias, una barra con sus colores; si es de todos, el verde del hogar; si es personal, el del dueño.
- **Indicadores**: un punto por evento con su color y un aro si hay tareas pendientes (incluye repeticiones futuras). Como mucho 3 marcas y un "+".
- **Menú siempre del hogar**: es lo que se cocina en casa. Si vives solo, es tuyo. El id del documento es día y momento, así dos personas no crean dos platos para la misma comida.
- **Sugerencias de platos**: se miran las 6 semanas anteriores; al escribir un plato ya hecho, se rellenan sus ingredientes.
- **A la compra**: se juntan los ingredientes desde hoy (o de toda la semana si es futura), sin repetir (sin tildes ni mayúsculas). Se usa la misma regla que al apuntar a mano: lo pendiente no se duplica y lo tachado vuelve a pendiente.
- **Calendario y menú comparten pestaña**: `/calendario` y `/calendario/menu`, para no añadir un sexto botón a la barra inferior.
