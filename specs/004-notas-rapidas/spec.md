# Spec de la fase 4: notas rápidas

**Carpeta**: `specs/004-notas-rapidas` | **Creada**: 2026-12-16 | **Estado**: En marcha (base primero, se ajusta probando el PR)

Un tablero de notas para lo que hay que tener a mano en casa: el código del portal, el teléfono del casero, "el lunes viene el técnico". Las notificaciones push se descartan: no queremos complicarnos.

## Historias de usuario

### 1. Apuntar algo en dos segundos (P1)
Escribo y le doy a enviar, sin abrir nada más.

**Se acepta si**:
1. Arriba del tablero hay una caja: escribo, envío y la nota aparece.
2. Con el "+" se abre una hoja con más opciones (color, fijar, solo para mí).
3. Desde el "+" de Hoy también puedo escribir una nota.

### 2. Fijar lo importante (P1)
**Se acepta si**:
1. Con la chincheta fijo o suelto una nota.
2. Las fijadas salen arriba del tablero.
3. Las fijadas salen en Hoy (hasta 4) con un enlace al tablero.

### 3. Hogar o personal (P1)
**Se acepta si**:
1. Una nota puede ser "solo mía"; nadie más la ve.
2. El selector Hogar · Mío cambia entre ambas. Si vivo solo, no aparece.

### 4. Editar, colorear y borrar (P2)
**Se acepta si**:
1. Al tocar una nota la edito.
2. Elijo un color suave entre unos pocos.
3. Al borrar puedo deshacer.
4. Con muchas notas aparece un buscador.

## Requisitos clave
- **R-01**: Solo los miembros ven las notas del hogar; las personales solo su dueño (reglas con tests).
- **R-02**: Cualquier miembro edita, fija y borra las notas del hogar; solo el dueño la hace personal.
- **R-03**: Sigue funcionando el modo demo sin Firebase.

## Entidades
- **Nota**: texto (hasta 500 caracteres), ámbito, dueño, creada, editada, fijada, color.

## Fuera de esta fase
Notificaciones push (descartadas), recordatorios con fecha, listas de comprobación dentro de una nota, imágenes, etiquetas.
