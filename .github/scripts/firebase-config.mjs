// Lee el secreto FIREBASE_CONFIG (el bloque `firebaseConfig` tal como se copia de la consola de
// Firebase) y deja sus valores como salidas del paso, para compilar y desplegar. Lo usa deploy.yml.
//
// El bloque es un objeto de JavaScript, no JSON, pero aquí es solo texto: se buscan las claves
// conocidas y nunca se ejecuta. GitHub oculta en el registro el secreto completo, no sus partes,
// así que cada valor se oculta aparte antes de usarlo.
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const REQUIRED = ['apiKey', 'authDomain', 'projectId', 'appId']
const OPTIONAL = ['storageBucket', 'messagingSenderId']

// Al copiar desde el móvil, las comillas rectas pueden acabar siendo tipográficas.
const QUOTE = '["\'`“”‘’]'

/** Saca los valores del bloque. Los que no aparecen (o no tienen un formato válido) van en `missing`. */
export function parseFirebaseConfig(text) {
  const values = {}
  for (const key of [...REQUIRED, ...OPTIONAL]) {
    const match = text.match(new RegExp(`(?<![\\w$])${key}${QUOTE}?\\s*:\\s*${QUOTE}([\\w.:-]+)${QUOTE}`))
    if (match) values[key] = match[1]
  }
  return { values, missing: REQUIRED.filter((key) => !values[key]) }
}

function main() {
  const text = process.env.FIREBASE_CONFIG ?? ''
  if (!text.trim()) {
    console.log('No hay secreto FIREBASE_CONFIG: se usan las variables del repositorio.')
    return
  }

  const { values, missing } = parseFirebaseConfig(text)
  for (const value of Object.values(values)) console.log(`::add-mask::${value}`)

  if (missing.length > 0) {
    console.log(
      `::error title=FIREBASE_CONFIG incompleto::No se encuentra: ${missing.join(', ')}. ` +
        'Copia otra vez el bloque firebaseConfig entero, de la { a la }, y vuelve a guardar el secreto.',
    )
    process.exitCode = 1
    return
  }

  for (const [key, value] of Object.entries(values)) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`)
  console.log('Configuración de Firebase leída del secreto FIREBASE_CONFIG.')
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main()
