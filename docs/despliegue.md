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

1. Entra en la [consola de Firebase](https://console.firebase.google.com) y pulsa **Crear un proyecto**. Ponle un nombre (por ejemplo `homesync-casa-ana`). Google Analytics no hace falta.
2. En la página del proyecto pulsa el icono **`</>`** (app web). Ponle un nombre y marca **Configurar también Firebase Hosting**. Copia los valores de `firebaseConfig` que te muestra (los vuelves a ver en *Configuración del proyecto → Tus apps*).
3. **Login con Google**: *Compilación → Authentication → Comenzar → Método de acceso → Google → Habilitar*. Elige tu correo de asistencia y guarda.
4. **Base de datos**: *Compilación → Firestore Database → Crear base de datos*. Edición estándar, ubicación cercana (por ejemplo `europe-southwest1`, Madrid) y **modo de producción**.

## 4. Pon tu configuración en `.env.local`

```bash
cp .env.example .env.local
```

Abre `.env.local` y pega cada valor de `firebaseConfig` en su línea:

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
