import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseFirebaseConfig } from './firebase-config.mjs'

const expected = {
  apiKey: 'AIzaSyEjemplo-_123',
  authDomain: 'homesync-casa-ana.firebaseapp.com',
  projectId: 'homesync-casa-ana',
  storageBucket: 'homesync-casa-ana.firebasestorage.app',
  messagingSenderId: '123456789012',
  appId: '1:123456789012:web:abc123',
}

const block = `{
  apiKey: "AIzaSyEjemplo-_123",
  authDomain: "homesync-casa-ana.firebaseapp.com",
  projectId: "homesync-casa-ana",
  storageBucket: "homesync-casa-ana.firebasestorage.app",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123"
}`

const fullSnippet = `// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = ${block.replace('abc123"\n', 'abc123",\n  measurementId: "G-ABC123",\n')};

// Initialize Firebase
const app = initializeApp(firebaseConfig);`

describe('parseFirebaseConfig', () => {
  it.each([
    ['el bloque de la { a la }', block],
    ['con const, punto y coma y coma final', `const firebaseConfig = ${block.replace('abc123"\n', 'abc123",\n')};`],
    ['el código entero de la consola', fullSnippet],
    ['JSON estricto', JSON.stringify(expected)],
    ['en una sola línea', block.replace(/\s*\n\s*/g, ' ')],
    ['sin las llaves', block.slice(1, -1)],
    ['comillas simples', block.replaceAll('"', "'")],
    ['comillas tipográficas', block.replace(/"([^"]*)"/g, '“$1”')],
    ['saltos de línea de Windows', block.replaceAll('\n', '\r\n')],
  ])('lee %s', (_, text) => {
    expect(parseFirebaseConfig(text)).toEqual({ values: expected, missing: [] })
  })

  it('dice qué falta si el bloque está cortado', () => {
    const cut = block.slice(0, block.indexOf('storageBucket'))
    expect(parseFirebaseConfig(cut).missing).toEqual(['appId'])
  })

  it('no exige los valores que la app no usa', () => {
    const text = block.replace(/ {2}(storageBucket|messagingSenderId).*\n/g, '')
    expect(parseFirebaseConfig(text).missing).toEqual([])
  })

  it('descarta valores con caracteres que no tocan', () => {
    for (const bad of ['x\\nPATH=/tmp', 'a b', '$(id)', '${{ secrets.X }}', '']) {
      const text = block.replace('"homesync-casa-ana"', () => `"${bad}"`)
      expect(parseFirebaseConfig(text).missing).toEqual(['projectId'])
    }
  })
})

describe('como paso de la acción', () => {
  function run(config) {
    const output = join(mkdtempSync(join(tmpdir(), 'firebase-config-')), 'output')
    writeFileSync(output, '')
    const script = fileURLToPath(new URL('./firebase-config.mjs', import.meta.url))
    const env = { ...process.env, FIREBASE_CONFIG: config, GITHUB_OUTPUT: output }
    let log
    let code = 0
    try {
      log = execFileSync(process.execPath, [script], { env, encoding: 'utf8' })
    } catch (e) {
      log = e.stdout
      code = e.status
    }
    return { log, code, output: readFileSync(output, 'utf8') }
  }

  it('oculta cada valor y lo deja como salida', () => {
    const { log, code, output } = run(block)
    expect(code).toBe(0)
    expect(Object.fromEntries(output.trimEnd().split('\n').map((line) => line.split('=')))).toEqual(expected)
    for (const value of Object.values(expected)) expect(log).toContain(`::add-mask::${value}\n`)
    // Fuera de las órdenes que ocultan valores, el registro no enseña ninguno.
    const visible = log.split('\n').filter((line) => !line.startsWith('::add-mask::')).join('\n')
    for (const value of Object.values(expected)) expect(visible).not.toContain(value)
  })

  it('falla sin enseñar el contenido si no entiende el bloque', () => {
    const { log, code, output } = run('esto no es la configuración')
    expect(code).toBe(1)
    expect(output).toBe('')
    expect(log).toContain('No se encuentra: apiKey, authDomain, projectId, appId')
    expect(log).not.toContain('esto no es')
  })

  it('sin el secreto no hace nada, para quien usa variables', () => {
    expect(run('')).toMatchObject({ code: 0, output: '' })
  })
})
