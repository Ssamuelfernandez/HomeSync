# Spec de la fase 1: base de la app y el hogar

**Carpeta**: `specs/001-base-hogar` | **Creada**: 2026-12-16 | **Estado**: Pendiente del OK de Samuel

Esta fase deja la app instalable, con login, hogares, miembros y la pantalla de inicio vacía lista para las fases siguientes. Todavía no hay tareas, listas ni calendario reales.

## Historias de usuario

### 1. Entrar con Google e instalar la app (P1)
Abro la web desde el móvil, entro con mi cuenta de Google y puedo añadirla a la pantalla de inicio como una app. La próxima vez entro directamente, sin volver a iniciar sesión.

**Se acepta si**:
1. Sin sesión, veo una pantalla de bienvenida con el botón "Entrar con Google".
2. Tras entrar, si no pertenezco a ningún hogar, me lleva a crear o unirme a uno.
3. Al cerrar y volver a abrir, sigo dentro.
4. El navegador del móvil ofrece instalarla y se abre a pantalla completa, con su icono y nombre.
5. Puedo cerrar sesión desde mi perfil.

### 2. Crear un hogar o unirme con un enlace (P1)
Creo mi hogar poniéndole un nombre y quedo como admin. Desde ahí genero un enlace de invitación y se lo paso a mis compañeros por WhatsApp. Quien lo abre, entra con Google y queda dentro del hogar.

**Se acepta si**:
1. Puedo crear un hogar con solo un nombre (lo demás es opcional).
2. Quien crea el hogar es admin.
3. Un admin puede generar un enlace de invitación, copiarlo o compartirlo, y anularlo.
4. Al abrir el enlace sin sesión, primero pido entrar con Google y luego me une al hogar.
5. Un enlace anulado o caducado muestra un mensaje claro y no une a nadie.
6. Si ya estoy en ese hogar, el enlace solo me lleva a él.

### 3. Sección "Hogar": perfiles y roles (P2)
En la sección "Hogar" veo quién vive en casa. Cada uno tiene un perfil sencillo y un color pastel propio. Los admins gestionan quién es admin.

**Se acepta si**:
1. Veo la lista de miembros con nombre, avatar (foto de Google, iniciales o emoji) y su color.
2. Puedo editar mi perfil: nombre visible, avatar, color y un dato útil de casa (por ejemplo, "alérgico al gluten" o "llego tarde los martes").
3. Un admin puede hacer admin a otro miembro, quitarle el rol o sacarlo del hogar.
4. Siempre queda al menos un admin.
5. Cualquier miembro puede salir del hogar por su cuenta.
6. Un admin puede cambiar el nombre del hogar.

### 4. Selector hogar / personal (P2)
Arriba hay un selector "Hogar · Mío" que cambia lo que veo. Lo personal solo lo veo yo.

**Se acepta si**:
1. El selector aparece en las pantallas de contenido y recuerda mi última elección.
2. Si el hogar solo tiene una persona, el selector no aparece.
3. En esta fase cambia el contenido de la pantalla de inicio (aunque aún esté vacía) y deja preparado el mecanismo para las fases siguientes.

### 5. Pantalla "Hoy" (P3)
Al abrir la app veo un saludo, la fecha y una tira de días en píldoras. Debajo, los huecos donde aparecerán las tareas, eventos y comidas del día, con mensajes amables mientras estén vacíos.

**Se acepta si**:
1. Veo "Buenos días/tardes/noches, [nombre]" y la fecha de hoy.
2. Veo la semana en píldoras con hoy marcado, y puedo tocar otro día.
3. Hay secciones vacías para Tareas, Calendario y Comida con un texto de estado vacío.
4. La barra de navegación inferior flotante lleva a Hoy, Hogar y a las secciones futuras (marcadas como "próximamente").
5. El botón "+" está visible (en esta fase muestra "próximamente").

## Casos límite
- Sin conexión: la app abre y muestra lo último que tenía, con un aviso discreto.
- Alguien me saca del hogar mientras lo uso: vuelvo a la pantalla de crear o unirme.
- Una persona puede estar en un solo hogar en esta fase.

## Requisitos clave
- **R-01**: Login solo con Google.
- **R-02**: Solo los miembros de un hogar ven sus datos; lo personal solo lo ve su dueño.
- **R-03**: Los enlaces de invitación caducan (por defecto en 7 días) y se pueden anular.
- **R-04**: Toda la interfaz en español y con el estilo de la constitución.
- **R-05**: Se puede ejecutar en local y probar desde el móvil en la misma WiFi.

## Entidades
- **Usuario**: persona con cuenta de Google.
- **Hogar**: nombre y lista de miembros.
- **Miembro**: usuario dentro de un hogar, con rol (admin o miembro), nombre visible, avatar, color y dato útil.
- **Invitación**: enlace de un hogar, con caducidad y estado (activa o anulada).

## Criterios de éxito
- Crear un hogar e invitar a alguien lleva menos de 1 minuto.
- Un segundo móvil se une con el enlace sin ayuda.
- La app se instala en Android y en iPhone desde el navegador.

## Fuera de esta fase
Tareas, listas, calendario, menú, notas, avisos push y sincronización con Google Calendar (fases 2 a 5). Varios hogares por persona.
