# Instalar HomeSync en tu hogar

Esta guía explica, paso a paso, cómo poner en marcha tu propia instalación de HomeSync con tu cuenta de Google. No hace falta servidor ni saber programar. La primera vez lleva alrededor de una hora; las actualizaciones posteriores, un par de minutos.

> [!NOTE]
> HomeSync está en desarrollo activo. Si algún paso no coincide con lo que ves, puede que la guía o la consola de Firebase hayan cambiado: consulta la versión más reciente de esta guía en el repositorio original y el [CHANGELOG](../CHANGELOG.md).

Cada hogar tiene **su copia del código** (un *fork* en GitHub) y **su propio proyecto de Firebase**, que es donde viven los datos y la web. Es gratis para el uso de una casa (plan Spark de Firebase, sin tarjeta).

## Lo que necesitas

- Una cuenta de **Google** (la de Gmail vale). Será la "dueña" del proyecto.
- Una cuenta de **GitHub** (gratis, en [github.com](https://github.com)).
- Un ordenador con **[Node.js](https://nodejs.org) 22 o superior** y **[Git](https://git-scm.com)**. Solo para la primera vez: luego se puede actualizar desde el navegador (paso 7).

## 1. Haz tu fork

1. Si el repositorio original es privado, pide acceso a quien lo mantiene. Recibirás una invitación de GitHub por correo.
2. Abre el repositorio en GitHub y pulsa **Fork** (arriba a la derecha) → **Create fork**.
3. Ya tienes tu copia en `https://github.com/<tu-usuario>/homesync`.

> Si el repositorio original es privado, tu fork también lo será y dependerá de ese acceso: si se retira, GitHub elimina el fork. Tus datos no se pierden, porque viven en tu proyecto de Firebase, pero dejarás de recibir actualizaciones.

## 2. Descárgalo en tu ordenador

```bash
git clone https://github.com/<tu-usuario>/homesync.git
cd homesync
npm install
npm run dev
```

Abre http://localhost:5173: verás la app en **modo demo** (datos de prueba, solo en ese navegador). Si funciona, sigue.

## 3. Crea tu proyecto de Firebase

Todo este paso se hace en la web de Firebase, no en el código. La consola de Firebase cambia de aspecto de vez en cuando, así que algún texto puede ser un poco distinto, pero los pasos son estos.

### 3.1 Crea el proyecto

1. Entra en la [consola de Firebase](https://console.firebase.google.com) con tu cuenta de Google.
2. Pulsa **Crear un proyecto** (o **Empezar con un proyecto de Firebase**).
3. Ponle un nombre, por ejemplo `homesync-casa-ana`. Firebase le añade unas letras al final para hacerlo único (por ejemplo `homesync-casa-ana-a1b2c`): ese es el **id del proyecto**, lo verás más adelante.
4. Acepta las condiciones y pulsa **Continuar**. Si te ofrece Gemini o **Google Analytics**, desactívalos: no hacen falta.
5. Pulsa **Crear proyecto**, espera un momento y pulsa **Continuar**. Llegas a la portada del proyecto.

### 3.2 Registra la app web y copia su configuración

Firebase necesita saber que vas a usar el proyecto desde una web. Al registrarla te da seis valores (la "configuración") que la app necesita para conectarse a tu proyecto.

1. **Busca el botón de app web.** En la portada del proyecto (*Descripción general del proyecto*, arriba a la izquierda) hay un texto tipo *"Añade Firebase a tu app para empezar"* con unos iconos redondos: iOS, Android, **`</>`** y otros. El de **`</>`** es el de **web**. Púlsalo.
   - ¿No lo ves? Pulsa el **engranaje ⚙** que hay junto a *Descripción general del proyecto* → **Configuración del proyecto**. Baja hasta la sección **Tus apps** y pulsa el icono **`</>`** (o **Añadir app** → **`</>`**).
2. **Registrar app.** Escribe un apodo, por ejemplo `HomeSync`. Marca la casilla **Configurar también Firebase Hosting para esta app** y deja el sitio que te propone. Pulsa **Registrar app**.
3. **Agrega el SDK de Firebase.** Ahora verás un bloque de código bastante largo. **No tienes que hacer nada de lo que dice** (ni `npm install firebase` ni copiar el código): la app ya lo trae hecho. Lo único que te interesa son las líneas de dentro de `const firebaseConfig = { ... }`, que se parecen a esto:

   ```js
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "homesync-casa-ana-a1b2c.firebaseapp.com",
     projectId: "homesync-casa-ana-a1b2c",
     storageBucket: "homesync-casa-ana-a1b2c.firebasestorage.app",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abc123..."
   };
   ```

   Esos seis valores (lo que va entre comillas) son los que pegarás en el paso 4. Puedes hacerlo ya: deja esta pestaña abierta, sigue el paso 4 y vuelve aquí. O cópialos a una nota temporal.
4. Pulsa **Siguiente**. El asistente tiene dos pantallas más, y **ninguna hace falta hacerla ahora**:
   - **Instala Firebase CLI** (`npm install -g firebase-tools`): no lo necesitas. La herramienta `firebase` ya viene dentro de HomeSync y se instala sola con el `npm install` del paso 2; por eso en esta guía se usa como `npx firebase`. Si aun así la instalas, no pasa nada. Pulsa **Siguiente**.
   - **Realiza la implementación en Firebase Hosting** (`firebase login`, `firebase init`, `firebase deploy`): **no ejecutes nada de esto**, y sobre todo no `firebase init`, que te haría preguntas y podría sobrescribir archivos de configuración que HomeSync ya trae. La publicación la harás en el paso 5, cuando la app ya tenga tu configuración. Pulsa **Ir a la consola**.

> **¿Has cerrado la pantalla sin copiar los valores?** No pasa nada: engranaje ⚙ → **Configuración del proyecto** → baja a **Tus apps** → elige tu app web → en *Configuración y configuración del SDK* marca **Config**. Ahí tienes otra vez el bloque `firebaseConfig`.
>
> **¿Es peligroso que alguien los vea?** No. Estos valores no son secretos: acaban dentro de la web publicada y cualquiera puede verlos. Lo que protege tus datos son las reglas de Firestore que subes en el paso 5.

### 3.3 Activa el login con Google

1. En el menú de la izquierda: **Compilación** (en inglés, **Build**) → **Authentication** → **Comenzar**.
2. Pestaña **Método de acceso** → elige **Google** → activa el interruptor **Habilitar**.
3. En *Correo electrónico de asistencia del proyecto* elige tu correo y pulsa **Guardar**.
4. Para que el login funcione también en Safari de iPhone, autoriza la dirección de tu web como vuelta del login de Google. Abre [Google Cloud → Credenciales](https://console.cloud.google.com/apis/credentials), elige arriba tu proyecto de Firebase y entra en el cliente OAuth *Web client (auto created by Google Service)*. En *URIs de redireccionamiento autorizados* pulsa **Agregar URI**, escribe `https://<tu-proyecto>.web.app/__/auth/handler` (con el ID de tu proyecto, el mismo que verás en `authDomain` antes de `.firebaseapp.com`) y pulsa **Guardar**. Google puede tardar unos minutos en aplicarlo.

### 3.4 Crea la base de datos

1. En el menú de la izquierda: **Compilación** → **Firestore Database** → **Crear base de datos**.
2. Si te pregunta la edición, elige **Edición estándar**.
3. Ubicación: una cercana, por ejemplo `europe-southwest1` (Madrid). No se puede cambiar después.
4. Elige **Iniciar en modo de producción** y pulsa **Crear**. Que no te asuste: en este modo nadie puede leer nada hasta que subas las reglas de HomeSync en el paso 5.

## 4. Pon tu configuración en `.env.local`

```bash
cp .env.example .env.local
```

Abre `.env.local` con cualquier editor de texto (VS Code, el Bloc de notas...) y pega cada valor del bloque `firebaseConfig` del paso 3.2 en su línea, **sin comillas** y sin espacios alrededor del `=`. Por ejemplo, si en Firebase pone `projectId: "homesync-casa-ana-a1b2c"`, en `.env.local` escribes `VITE_FIREBASE_PROJECT_ID=homesync-casa-ana-a1b2c`.

| En `firebaseConfig` | En `.env.local` |
| --- | --- |
| `apiKey` | `VITE_FIREBASE_API_KEY` |
| `authDomain` | `VITE_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `VITE_FIREBASE_PROJECT_ID` |
| `storageBucket` | `VITE_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `VITE_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `VITE_FIREBASE_APP_ID` |

Estos valores no son secretos (acaban dentro de la web), pero `.env.local` nunca se sube a git, así que tu fork sigue siendo igual que el original.

## 5. Sube las reglas y publica la web

Aquí publicas HomeSync en internet, en tu proyecto de Firebase. Se hace desde una **terminal** en la carpeta del proyecto, con la herramienta `firebase` que ya viene incluida (por eso se escribe `npx firebase` y no solo `firebase`). Antes de empezar, comprueba que tienes el `.env.local` relleno (paso 4): la web se publica con lo que haya en ese archivo.

### 5.1 Abre una terminal en la carpeta del proyecto

- **Con VS Code**: abre la carpeta `homesync` (*Archivo → Abrir carpeta*) y luego *Terminal → Nuevo terminal*. Se abre abajo, ya en la carpeta correcta.
- **Sin VS Code**: abre la Terminal (Mac) o el Símbolo del sistema (Windows) y entra en la carpeta con `cd`, por ejemplo `cd Documentos/homesync`.

Cada comando de abajo se escribe (o se pega) y se ejecuta con **Enter**, uno a uno, esperando a que termine el anterior.

### 5.2 Inicia sesión en Firebase

```bash
npx firebase login
```

- La primera vez puede preguntarte si quieres activar Gemini o enviar datos de uso a Firebase. Responde lo que quieras (`n` y Enter vale).
- Se abre el navegador: **elige la misma cuenta de Google con la que creaste el proyecto** y pulsa *Permitir*.
- En la terminal verás `Success! Logged in as tu-correo@gmail.com`.

### 5.3 Elige tu proyecto

```bash
npx firebase use --add
```

1. Te muestra la lista de tus proyectos de Firebase. Muévete con las **flechas ↑ ↓**, colócate en el tuyo (por ejemplo `homesync-casa-ana-a1b2c`) y pulsa **Enter**.
2. Te pregunta *What alias do you want to use for this project?*. Escribe `default` y pulsa **Enter**.
3. Verás `Now using alias default (homesync-casa-ana-a1b2c)`. Esto crea un archivo `.firebaserc` en la carpeta que recuerda tu proyecto, así que no tendrás que repetirlo. Ese archivo es solo tuyo y git lo ignora: no se sube a GitHub.

### 5.4 Sube las reglas de seguridad

```bash
npx firebase deploy --only firestore:rules
```

Sube a tu base de datos las reglas que deciden quién puede ver y cambiar cada cosa (por ejemplo, que solo los miembros de tu hogar vean tus listas). Hasta este momento la base de datos estaba cerrada a todo el mundo. Debe terminar con `✔ Deploy complete!`.

### 5.5 Publica la web

```bash
npm run deploy
```

Este comando hace dos cosas: **compila** la app con tu `.env.local` (tarda un poco y saca bastante texto, es normal) y la **sube** a Firebase Hosting. Al final verás algo así:

```
✔  Deploy complete!

Hosting URL: https://homesync-casa-ana-a1b2c.web.app
```

Esa **Hosting URL** es la dirección de tu HomeSync. Guárdala.

### 5.6 Ábrela en el móvil e invita a tu gente

1. Abre la dirección en el móvil, pulsa **Entrar con Google** y crea tu hogar.
2. Instálala como app: en **iPhone**, desde Safari, botón Compartir → *Añadir a pantalla de inicio*; en **Android**, desde Chrome, menú ⋮ → *Instalar aplicación* (o *Añadir a pantalla de inicio*).
3. Para invitar a los demás: en **Hoy**, toca el nombre de tu hogar (arriba del todo), pulsa **Invitar a alguien** y comparte el enlace por WhatsApp. El enlace dura 7 días.

### Si algo falla

- **Windows: `No se puede cargar el archivo ... npx.ps1 porque la ejecución de scripts está deshabilitada`.** Es PowerShell. Abre el *Símbolo del sistema* (cmd) en vez de PowerShell, o en VS Code cambia el terminal con la flecha ▾ junto al **+** → *Command Prompt*. Y repite el comando.
- **`No currently active project`** o te pide un proyecto: no has hecho el paso 5.3, o estás en otra carpeta. Comprueba que estás en `homesync` y repite `npx firebase use --add`.
- **`Permission denied` o `403`**: has iniciado sesión con otra cuenta de Google. Ejecuta `npx firebase logout`, luego `npx firebase login` y elige la cuenta buena.
- **La web abre en "modo demo"** o con datos de prueba: el `.env.local` estaba vacío o mal al compilar. Revísalo (paso 4) y vuelve a ejecutar `npm run deploy`.
- **Al entrar con Google sale un error de dominio no autorizado**: la dirección `.web.app` se autoriza sola, pero si usas otra, añádela en la consola de Firebase en *Authentication → Configuración → Dominios autorizados*.
- **En iPhone, al entrar con Google sale "Unable to process request due to missing initial state"** o `redirect_uri_mismatch`: la app usa su propia dirección `.web.app` para el login (Safari bloquea el login si va por otro dominio). Falta el paso 3.3.4: añade `https://<tu-proyecto>.web.app/__/auth/handler` como URI de redireccionamiento autorizado y espera unos minutos.
- **Cambias algo en `.env.local`** (por ejemplo para activar Google Calendar): vuelve a ejecutar `npm run deploy`. Las reglas (5.4) solo hay que subirlas de nuevo cuando haya una versión nueva de HomeSync (paso 7).

## 6. (Opcional) Google Calendar

Para ver tus eventos de Google en HomeSync y copiar los planes de casa a Google (con sus avisos), sigue [google-calendar.md](./google-calendar.md). Son cinco minutos más.

## 7. Mantenerlo al día

Cuando se publique una versión nueva, revisa el [CHANGELOG](../CHANGELOG.md) por si incluye algún paso extra y tráela a tu fork:

1. Abre tu fork en GitHub. Si hay cambios nuevos verás *This branch is X commits behind*.
2. Pulsa **Sync fork → Update branch**.

Luego hay que volver a desplegar. Tienes dos formas:

### A. A mano, desde tu ordenador

```bash
git pull
npm install
npx firebase deploy --only firestore:rules
npm run deploy
```

### B. Solo, con GitHub Actions (recomendado)

El repositorio trae una acción (`.github/workflows/deploy.yml`) que, cada vez que cambia `main` (también al pulsar *Sync fork*), compila la app y sube la web y las reglas a **tu** Firebase. Hasta que la configures no hace nada. Se configura una vez:

**a) Activa Actions en tu fork.** En la pestaña **Actions** de tu fork, pulsa *I understand my workflows, go ahead and enable them*. GitHub las desactiva en los forks por seguridad.

**b) Crea una cuenta de servicio** (una "llave" para que GitHub pueda desplegar en tu proyecto):

1. Abre la [consola de Google Cloud](https://console.cloud.google.com/iam-admin/serviceaccounts) y elige tu proyecto de Firebase arriba (tiene el mismo nombre).
2. **Crear cuenta de servicio**. Nombre: `github-deploy`. Pulsa *Crear y continuar*.
3. Dale estos roles (búscalos por nombre):
   - **Administrador de Firebase Hosting** (*Firebase Hosting Admin*)
   - **Administrador de reglas de Firebase** (*Firebase Rules Admin*)
   - **Usuario de cuenta de servicio** (*Service Account User*)
   - **Consumidor de Service Usage** (*Service Usage Consumer*)
4. Pulsa *Listo*. Entra en la cuenta creada → pestaña **Claves → Agregar clave → Crear clave nueva → JSON**. Se descarga un archivo `.json`.

> Ese archivo sí es secreto: da permiso para desplegar en tu proyecto. No lo subas a git ni lo mandes por chat. Cuando lo hayas pegado en GitHub, bórralo del ordenador.

**c) Guárdalo en GitHub.** En tu fork: *Settings → Secrets and variables → Actions*.

En la pestaña **Secrets**, crea dos secretos con *New repository secret*. En *Name* va el nombre tal cual y en *Secret*, el contenido:

1. `FIREBASE_SERVICE_ACCOUNT`: el contenido entero del `.json` que acabas de descargar.
2. `FIREBASE_CONFIG`: el bloque `firebaseConfig` del paso 3.2, copiado tal cual, desde la `{` hasta la `}`. Para volver a verlo: consola de Firebase → engranaje ⚙ → **Configuración del proyecto** → **Tus apps** → **Config**.

Si hiciste el paso 6 (Google Calendar), abre además la pestaña **Variables** → *New repository variable* y crea `VITE_GOOGLE_CALENDAR` con el valor `true`. Sin ella, la web que publica la acción no tendrá la conexión con Google Calendar, aunque la tengas en tu `.env.local`.

> **¿Quién puede ver esto?** Nadie, ni siquiera tú: una vez guardado, un secreto se puede cambiar o borrar, pero no volver a leer. La acción tampoco enseña los datos de tu proyecto en su registro, que en un repositorio público puede abrir cualquiera: en su lugar salen asteriscos (`***`).
>
> **¿Ya lo tenías configurado con variables** (`FIREBASE_PROJECT_ID` y las `VITE_FIREBASE_*`)? Sigue funcionando igual. Si prefieres que esos valores no salgan en el registro, crea el secreto `FIREBASE_CONFIG` y borra esas variables. Si están los dos, manda el secreto.

**d) Pruébala.** Pestaña **Actions → Desplegar en Firebase → Run workflow**. En un par de minutos debe salir en verde. Desde entonces, *Sync fork* basta para actualizar la app.

Si la acción termina sin desplegar (*deploy* sale en gris, como saltado), falta algún secreto del paso c o su nombre no es exacto.

Si falla, abre la ejecución y mira el paso en rojo:
- *Leer la configuración de Firebase*: el secreto `FIREBASE_CONFIG` está incompleto. El mensaje dice qué falta. Copia otra vez el bloque entero y guárdalo de nuevo.
- *Permission denied* o *403*: a la cuenta de servicio le falta algún rol del paso b.
- *Tests* en rojo: la versión nueva tiene un fallo. Tu app sigue funcionando con la versión anterior. Abre un issue en el repositorio original para avisar.

## Preguntas rápidas

- **¿Cuánto cuesta?** Nada para una casa. El plan gratuito de Firebase da de sobra (50 000 lecturas al día). HomeSync no usa nada de pago.
- **¿Quien mantiene HomeSync puede ver mis datos?** No. Tus datos están en tu proyecto de Firebase, con tu cuenta de Google, y nadie más tiene acceso.
- **¿Y si hago cambios en mi fork?** Puedes, pero *Sync fork* puede dar conflictos si tocas los mismos archivos. Lo más cómodo es no cambiar el código y dejar toda tu configuración en `.env.local` y en los secretos de GitHub.
- **Probar en el móvil sin desplegar**: `npm run dev` muestra una dirección `Network` (por ejemplo `http://192.168.1.50:5173`). Ábrela con el móvil en la misma WiFi y añade esa IP en *Authentication → Configuración → Dominios autorizados*.
