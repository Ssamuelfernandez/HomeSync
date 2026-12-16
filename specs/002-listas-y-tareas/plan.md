# Plan de implementación: fase 2, listas de la compra y tareas

**Spec**: [spec.md](./spec.md) | **Fecha**: 2026-12-16

## Resumen
Listas de la compra por tienda con artículos en tiempo real y tareas con fecha, responsable, repetición y turnos opcionales. Todo es del hogar o personal. La pantalla Hoy muestra las tareas del día, los puntos de la semana y las listas.

## Comprobación de la constitución
- Simple por defecto: lista con solo nombre, tarea con solo título. Fecha, responsable, repetición y turnos opcionales. ✓
- Hogar o personal: campo `scope` + `ownerId` en listas y tareas; las reglas lo hacen cumplir. ✓
- Un modelo para todos: con una sola persona no se ven "Quién", "Turnos" ni "Solo para mí". ✓
- Capa de datos abstraída: nuevos `ListRepository` y `TaskRepository` en `src/data/ports.ts`, con versión Firebase y demo. ✓
- Sin dependencias nuevas. ✓

## Modelo de datos (Firestore)
- `households/{hid}/lists/{listId}`: `name`, `store`, `scope`, `ownerId`, `createdAt`.
- `households/{hid}/lists/{listId}/items/{itemId}`: `text`, `checked`, `addedBy`, `checkedBy`, `createdAt`.
- `households/{hid}/tasks/{taskId}`: `title`, `scope`, `ownerId`, `createdAt`, `assignee`, `due` (`yyyy-mm-dd` o null), `repeat` (`{every, unit}` o null), `rotation` (uids o null), `done`, `doneAt`, `doneBy`, `lastDoneAt`, `lastDoneBy`.

Las fechas de tareas son texto `yyyy-mm-dd` en hora local: evita líos de zona horaria y se compara como texto.

## Decisiones
- **Lectura**: dos consultas por colección (`scope == household` y `scope == personal && ownerId == yo`), unidas en el cliente. Las reglas no filtran, así que una consulta sin filtro se rechaza. No necesitan índices compuestos.
- **Tareas repetidas**: no se cierran. Al hacerlas, la fecha avanza manteniendo el ritmo y saltando al primer día futuro; con turnos, el responsable pasa al siguiente que siga en el hogar. Se guarda la última vez y quién.
- **Deshacer**: el aviso de "¡Hecho!" trae un botón que restaura el estado anterior.
- **Repeticiones futuras**: la pantalla Hoy proyecta las repetidas en días futuros (atenuadas) y cuenta los puntos de las píldoras.
- **Sin duplicados en listas**: al apuntar algo ya pendiente se avisa; si estaba tachado, vuelve a pendiente. Se compara sin tildes ni mayúsculas.
- **Escrituras sin esperar** al servidor (tachar, apuntar, completar): Firestore las aplica en local y las sube al haber conexión.
- **Permisos**: cualquier miembro crea, edita, completa y borra lo del hogar. Solo el dueño pasa algo de hogar a personal o al revés. El responsable de una tarea tiene que ser del hogar.
