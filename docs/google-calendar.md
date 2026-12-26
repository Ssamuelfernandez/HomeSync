# Conectar Google Calendar (opcional)

Con esto, cada persona del hogar puede, desde **Hogar → Ajustes → Google Calendar** (Hogar se abre tocando el nombre del hogar en Hoy):

- **Ver sus eventos de Google** (trabajo, médico…) junto a los de casa, en Agenda y en Hoy. Solo los ve ella; HomeSync no los guarda.
- **Copiar los planes de HomeSync a su Google Calendar**. Así le llegan los avisos de Google en el móvil, que es lo que suple que HomeSync no tenga notificaciones.

Todo funciona desde el navegador, en el plan gratuito de Firebase, sin Cloud Functions.

## Activarlo (una vez, quien despliega)

1. **Activa la API.** Abre la [Biblioteca de APIs de Google Cloud](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com), elige arriba tu proyecto de Firebase (mismo nombre) y pulsa **Habilitar** en *Google Calendar API*.
2. **Revisa la pantalla de consentimiento.** En [Google Auth Platform](https://console.cloud.google.com/auth/overview) (antes "Pantalla de consentimiento de OAuth"), Firebase ya la creó al activar el login con Google. Mira la sección **Público** (*Audience*):
   - Si está **En producción**: no hay que hacer nada más. Como la app no está verificada por Google, la primera vez cada persona verá *"Google no ha verificado esta aplicación"*. Es lo esperado en una app de uso privado que no ha pasado la verificación de Google: pulsa **Configuración avanzada → Ir a … (no seguro)**. Google limita estas apps a 100 usuarios, más que suficiente para un hogar.
   - Si está **En prueba** (*Testing*): añade el correo de cada persona del hogar en **Usuarios de prueba**. Si no, Google les dará un error al conectar.
3. **Enciéndelo en la app**: pon `VITE_GOOGLE_CALENDAR=true` en `.env.local` (y en la variable de GitHub del mismo nombre, si usas el [despliegue automático](./despliegue.md#7-mantenerlo-al-día)) y vuelve a desplegar con `npm run deploy`.

En el modo demo esa opción siempre aparece, con un Google Calendar simulado, para ver cómo funciona.

## Usarlo

1. **Hogar → Ajustes → Google Calendar → Conectar con Google.** Se abre la ventana de Google con la misma cuenta del login. Marca las casillas de Calendar si te las pregunta.
2. **Ver en HomeSync**: elige qué calendarios de Google ver. Por defecto, el principal.
3. **Copiar los planes de HomeSync a**: elige un calendario tuyo (o *No copiar*). Se copian los planes del hogar y, si quieres, tus personales.

Un consejo para familias: crea en Google Calendar un calendario "Casa", compártelo con todos y que cada uno lo elija como destino. Todos lo ven igual y nadie se duplica.

## Limitaciones conocidas

- **El permiso dura una hora.** Sin un servidor, Google no deja renovarlo en segundo plano. Cuando caduca, aparece en Agenda el aviso *Google Calendar está en pausa* con el botón **Renovar**. Es un toque, sin volver a elegir cuenta.
- **La copia se hace con la app abierta.** Si Lucía añade un plan y nadie que copia abre HomeSync, llegará a Google la próxima vez que alguien lo abra con el permiso vigente.
- **Va en un solo sentido**: HomeSync → Google. Lo que cambies o borres en Google no vuelve a HomeSync, y se rehace la próxima vez que ese plan cambie en HomeSync. Edita los planes en HomeSync.
- **Misma cuenta de Google que el login.** No se puede conectar otra cuenta (por ejemplo, la del trabajo). Si quieres ver ese calendario, compártelo en Google con tu cuenta personal y aparecerá en la lista.
- **Los ajustes son de cada dispositivo**: en el móvil y en el ordenador se eligen por separado.
- **Al cambiar de calendario de destino o elegir *No copiar***, se borran las copias que hiciste. Al **desconectar**, las copias se quedan en Google.

## Problemas típicos

- *"La API de Google Calendar no está activada"*: falta el paso 1, o se activó en otro proyecto.
- *"Google no dio permiso para el calendario"*: en la ventana de Google no se marcaron las casillas de Calendar. Desconecta y vuelve a conectar.
- *Error 403 `access_denied` al conectar*: la pantalla de consentimiento está **En prueba** y tu correo no está en *Usuarios de prueba*.
- *Usa la misma cuenta de Google*: en la ventana de Google elegiste otra cuenta distinta a la del login.
