# Plan de implementación: fase 4, notas rápidas

**Spec**: [spec.md](./spec.md) | **Fecha**: 2026-12-16

## Resumen
Tablero de notas a dos columnas, con caja para apuntar al momento, fijadas arriba y en Hoy, colores suaves, buscador y hogar/personal.

## Comprobación de la constitución
- Simple por defecto: una nota es solo texto. Color, fijar y "solo para mí" son opcionales. ✓
- Hogar o personal: `scope` + `ownerId`, como tareas, listas y eventos. ✓
- Un modelo para todos: con una sola persona no se ve el selector ni el avatar del autor. ✓
- Capa de datos abstraída: `NoteRepository` en `src/data/ports.ts`, con versión Firebase y demo. ✓
- Sin dependencias nuevas. ✓

## Modelo de datos (Firestore)
- `households/{hid}/notes/{id}`: `text`, `scope`, `ownerId`, `createdAt`, `updatedAt` (hora del servidor), `pinned`, `color` (`plain` | `sage` | `sand` | `rose` | `sky` | `butter`).

## Decisiones
- **Dónde vive**: pestaña Notas dentro de Listas (`/listas/notas`), igual que Menú dentro de Calendario, para no añadir un sexto botón a la barra inferior.
- **Orden**: fijadas primero; dentro de cada grupo, la última editada arriba.
- **Hoy**: sección Notas solo si hay alguna fijada, al final de la pantalla. Una nota creada desde el "+" de Hoy sale fijada por defecto, para que se vea ahí.
- **Autor**: en las notas del hogar se ve el avatar de quien la creó (si hay más de una persona).
- **Deshacer**: al borrar, el aviso ofrece deshacer, que la vuelve a crear.
- **Buscador**: aparece con más de 6 notas y no distingue tildes ni mayúsculas.
- **Push descartado**: se quita Cloud Messaging de la constitución y del README.
