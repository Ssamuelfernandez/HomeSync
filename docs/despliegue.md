# Monta tu propio HomeSync

Guía paso a paso para tener HomeSync en tu casa con tu propia cuenta de Google. No hace falta servidor ni saber programar: solo seguir los pasos. Calcula una hora la primera vez.

Cada hogar tiene **su copia del código** (un *fork* en GitHub) y **su propio proyecto de Firebase**, que es donde viven los datos y la web. Es gratis para el uso de una casa (plan Spark de Firebase, sin tarjeta).

## Lo que necesitas

- Una cuenta de **Google** (la de Gmail vale). Será la "dueña" del proyecto.
- Una cuenta de **GitHub** (gratis, en [github.com](https://github.com)).
- Un ordenador con **[Node.js](https://nodejs.org) 22 o superior** y **[Git](https://git-scm.com)**. Solo para la primera vez: luego se puede actualizar desde el navegador (paso 7).

## 1. Haz tu fork

1. Si el repositorio de Samuel es privado, pídele que te añada como colaborador (*Settings → Collaborators*). Te llegará una invitación por correo.
2. Abre el repositorio en GitHub y pulsa **Fork** (arriba a la derecha) → **Create fork**.
3. Ya tienes tu copia en `https://github.com/<tu-usuario>/homesync`.

> Si el repositorio original es privado, tu fork también lo será, y depende del acceso que te dé Samuel. Si algún día te quita el acceso, GitHub borra el fork. Para no depender de eso, Samuel puede hacer el repositorio público (no contiene datos ni claves).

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
3. Ponle un nombre, por ejemplo `homesync-casa-ana`. Firebase le añade unas letras al final para hacerlo único (por ejemplo `homesync-casa-ana-d81fd`): ese es el **id del proyecto**, lo verás más adelante.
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
     authDomain: "homesync-casa-ana-d81fd.firebaseapp.com",
     projectId: "homesync-casa-ana-d81fd",
     storageBucket: "homesync-casa-ana-d81fd.firebasestorage.app",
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

### 3.4 Crea la base de datos

1. En el menú de la izquierda: **Compilación** → **Firestore Database** → **Crear base de datos**.
2. Si te pregunta la edición, elige **Edición estándar**.
3. Ubicación: una cercana, por ejemplo `europe-southwest1` (Madrid). No se puede cambiar después.
4. Elige **Iniciar en modo de producción** y pulsa **Crear**. Que no te asuste: en este modo nadie puede leer nada hasta que subas las reglas de HomeSync en el paso 5.

## 4. Pon tu configuración en `.env.local`

```bash
cp .env.example .env.local
```

Abre `.env.local` con cualquier editor de texto (VS Code, el Bloc de notas...) y pega cada valor del bloque `firebaseConfig` del paso 3.2 en su línea, **sin comillas** y sin espacios alrededor del `=`. Por ejemplo, si en Firebase pone `projectId: "homesync-casa-ana-d81fd"`, en `.env.local` escribes `VITE_FIREBASE_PROJECT_ID=homesync-casa-ana-d81fd`.

| En `firebaseConfig` | En `.env.local` |
| --- | --- |
| `apiKey` | `VITE_FIREBASE_API_KEY` |
| `authDomain` | `VITE_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `VITE_FIREBASE_PROJECT_ID` |
| `storageBucket` | `VITE_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `VITE_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `VITE_FIREBASE_APP_ID` |

Estos valores no son secretos (acaban dentro de la web), pero `.env.local` nunca se sube a git, así que tu fork sigue siendo igual que el original.

## 5. Sube las reglas y la web

```bash
npx firebase login
npx firebase use --add        # elige tu proyecto y ponle el alias "default"
npx firebase deploy --only firestore:rules
npm run deploy
```

La app queda en `https://<tu-proyecto>.web.app`. Ábrela en el móvil, entra con Google y crea tu hogar. Para instalarla: iPhone, botón Compartir → *Añadir a pantalla de inicio*; Android, menú ⋮ → *Instalar aplicación*.

Para invitar a los demás: **Hogar → Crear enlace de invitación** y compártelo por WhatsApp.

## 6. (Opcional) Google Calendar

Para ver tus eventos de Google en HomeSync y copiar los planes de casa a Google (con sus avisos), sigue [google-calendar.md](./google-calendar.md). Son cinco minutos más.

## 7. Mantenerlo al día

Cuando Samuel publique novedades, tráelas a tu fork:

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

- Pestaña **Secrets** → *New repository secret*:
  - `FIREBASE_SERVICE_ACCOUNT`: pega el contenido entero del `.json`.
- Pestaña **Variables** → *New repository variable*, una por línea de tu `.env.local`:
  - `FIREBASE_PROJECT_ID`: el id de tu proyecto (por ejemplo `homesync-casa-ana`). Es la que enciende la acción.
  - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`: los mismos valores que en `.env.local`.
  - `VITE_GOOGLE_CALENDAR`: `true` solo si hiciste el paso 6.

**d) Pruébala.** Pestaña **Actions → Desplegar en Firebase → Run workflow**. En un par de minutos debe salir en verde. Desde entonces, *Sync fork* basta para actualizar la app.

Si falla, abre la ejecución y mira el paso en rojo:
- *Permission denied* o *403*: a la cuenta de servicio le falta algún rol del paso b.
- *Tests* en rojo: la versión nueva tiene un fallo. Avisa a Samuel; tu app sigue con la versión anterior.

## Preguntas rápidas

- **¿Cuánto cuesta?** Nada para una casa. El plan gratuito de Firebase da de sobra (50 000 lecturas al día). HomeSync no usa nada de pago.
- **¿Samuel ve mis datos?** No. Tus datos están en tu proyecto de Firebase, con tu cuenta de Google.
- **¿Y si hago cambios en mi fork?** Puedes, pero *Sync fork* puede dar conflictos si tocas los mismos archivos. Lo más cómodo es no cambiar el código y dejar toda tu configuración en `.env.local` y en las variables de GitHub.
- **Probar en el móvil sin desplegar**: `npm run dev` muestra una dirección `Network` (por ejemplo `http://192.168.1.50:5173`). Ábrela con el móvil en la misma WiFi y añade esa IP en *Authentication → Configuración → Dominios autorizados*.
