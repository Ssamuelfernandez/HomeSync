# Tareas: fase 1

## Fase A: base
- [x] T001 Proyecto Vite + React + TS, Tailwind 4, Inter, lucide
- [x] T002 PWA: manifest, iconos, service worker (`vite.config.ts`, `public/`)
- [x] T003 Tokens de estilo y componentes base (`src/index.css`, `src/components/`)

## Fase B: datos
- [x] T004 Tipos e interfaces (`src/data/types.ts`, `src/data/ports.ts`)
- [x] T005 Lógica pura con tests: roles, último admin, validez de invitación, saludo y semana (`src/logic/`)
- [x] T006 Backend Firebase: auth, hogares, miembros, invitaciones (`src/data/firebase/`)
- [x] T007 Backend demo en localStorage (`src/data/demo/`)
- [x] T008 Reglas de Firestore y `firebase.json`, con tests en el emulador (`tests/`)

## Fase C: historias
- [x] T009 [US1] Bienvenida con "Entrar con Google", sesión persistente, cerrar sesión
- [x] T010 [US2] Crear hogar, unirse por enlace, pantalla de invitación, errores de enlace
- [x] T011 [US3] Sección Hogar: miembros, roles, expulsar, salir, renombrar, invitaciones
- [x] T012 [US3] Editar perfil: nombre, avatar, color, dato útil
- [x] T013 [US4] Selector Hogar · Mío, recordado y oculto con un miembro
- [x] T014 [US5] Pantalla Hoy: saludo, píldoras de días, secciones vacías, nav flotante, FAB

## Fase D: cierre
- [x] T015 Aviso sin conexión y salida automática si te sacan del hogar
- [x] T016 README: ejecutar en local, probar en el móvil, configurar Firebase, desplegar
- [x] T017 Prueba de extremo a extremo con emuladores: crear hogar, invitar, unirse, editar perfil, roles, sacar a alguien, anular enlace
