# Spec de la fase 5: Google Calendar y guía de despliegue

**Carpeta**: `specs/005-google-calendar-y-despliegue` | **Creada**: 2026-12-16 | **Estado**: En marcha (base primero, se ajusta probando el PR)

Dos cosas: conectar el calendario de casa con Google Calendar, sin salir del plan gratuito, y que cualquier amigo pueda montar su propio HomeSync siguiendo una guía.

## Historias de usuario

### 1. Ver mis eventos de Google junto a los de casa (P1)
**Se acepta si**:
1. En Calendario hay un botón de Google Calendar. Si no está activado en el despliegue, no aparece.
2. Al conectar, elijo qué calendarios de Google ver (por defecto, el principal).
3. Sus eventos salen en Calendario y en Hoy, mezclados por hora, con su color y la etiqueta "Google". Son de solo lectura: al tocarlos se abren en Google.
4. Solo los veo yo; HomeSync no los guarda.

### 2. Copiar los planes de casa a Google (P1)
Así me llegan los avisos de Google en el móvil, ya que HomeSync no tiene notificaciones.

**Se acepta si**:
1. Elijo un calendario de Google de destino (o "No copiar").
2. Se copian los eventos del hogar y, si quiero, mis personales, con hora, repetición, nota y quién va.
3. Al crear, cambiar o borrar un plan en HomeSync, la copia se actualiza sola en unos segundos mientras la app está abierta. También hay un botón "Copiar ahora".
4. Copiar dos veces no duplica nada. Si varios miembros copian al mismo calendario, no se pisan.
5. Si cambio de calendario o dejo de copiar, se borran las copias que hice.

### 3. Montar mi propio HomeSync (P1)
**Se acepta si**:
1. Hay una guía paso a paso en español: fork, Firebase, `.env`, desplegar.
2. Explica cómo traer las novedades del repositorio original (Sync fork).
3. Hay una GitHub Action opcional que despliega sola al cambiar `main`, con las credenciales de cada uno. Si no está configurada, no hace nada.

## Requisitos clave
- **R-01**: Nada de Cloud Functions ni plan Blaze. Todo se hace desde el navegador.
- **R-02**: Google Calendar es opcional y se activa con `VITE_GOOGLE_CALENDAR=true`.
- **R-03**: Sigue funcionando el modo demo, con un Google Calendar de mentira.

## Fuera de esta fase
Traer a HomeSync los cambios hechos en Google (sincronización en los dos sentidos), copiar sin tener la app abierta, crear calendarios nuevos desde HomeSync y usar una cuenta de Google distinta a la del login.
