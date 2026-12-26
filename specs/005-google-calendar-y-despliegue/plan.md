# Plan de implementación: fase 5, Google Calendar y guía de despliegue

**Spec**: [spec.md](./spec.md) | **Fecha**: 2026-12-16

## Comprobación de la constitución
- Plan gratuito, sin Cloud Functions: todo va del navegador a la API de Google Calendar. ✓
- Simple por defecto: apagado salvo que se active en el `.env`; dentro, todo es opcional. ✓
- Cada hogar se aloja a sí mismo: guía de fork y Action con las credenciales de cada uno. ✓
- Capa de datos abstraída: `GoogleCalendarService` en `src/data/ports.ts`, con versión real y demo. ✓
- Sin dependencias nuevas y sin cambios en las reglas de Firestore. ✓

## Cómo funciona
- **Permiso**: `reauthenticateWithPopup` de Firebase Auth con la misma cuenta del login y los permisos `calendar.events` y `calendar.calendarlist.readonly`. Google da un token de una hora y, sin servidor, no hay forma de renovarlo sin un toque. Se guarda en `localStorage` de ese dispositivo.
- **Ver**: `events.list` con `singleEvents=true` del rango visible (semana o mes). No se guardan.
- **Copiar**: cada evento de HomeSync tiene un id fijo en Google (`hs` + id en hexadecimal) y unas marcas privadas (`homesync` = id del hogar, `hsOwner`, `hsHash`). Para sincronizar se piden los eventos con esa marca, se comparan huellas y solo se crea, cambia o borra lo necesario (`planSync`). Cada miembro solo borra lo del hogar y lo suyo.
- **Repeticiones**: `RRULE` semanal, mensual o anual. Para los días 29 a 31 se usa `BYSETPOS=-1`, que reproduce el "último día del mes" de HomeSync.
- **Ajustes**: por usuario y dispositivo en `localStorage` (qué calendarios ver, adónde copiar, incluir lo personal).

## Decisiones
- Una sola dirección (HomeSync → Google). Lo que se edite en Google no vuelve.
- Los eventos de Google se ven en Hogar y en Mío: solo los ve quien los conectó.
- Al desconectar, las copias se quedan en Google (siguen sirviendo para los avisos).
- La guía vive en `docs/despliegue.md` y la de Google en `docs/google-calendar.md`. La Action en `.github/workflows/deploy.yml` se salta si no está configurada (secreto `FIREBASE_CONFIG` o variable `FIREBASE_PROJECT_ID`).
