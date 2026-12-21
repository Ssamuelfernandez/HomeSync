# Demo pública en GitHub Pages

HomeSync tiene una demo que cualquiera puede abrir desde el navegador, sin registrarse. Se publica sola en GitHub Pages cada vez que cambia `main`, gracias a la GitHub Action [`demo-pages.yml`](../.github/workflows/demo-pages.yml).

## Qué es la demo

- Es la misma app, compilada en **modo demo**: no usa Firebase ni ninguna cuenta de Google.
- Arranca con un hogar de ejemplo (tres personas, tareas con turnos, planes, menú de la semana, listas y notas). Las fechas son relativas al día en que se abre, así que siempre parece al día.
- Lo que cambia quien la prueba se guarda **solo en su navegador** (localStorage). Nadie más lo ve y no se envía a ningún servidor.
- Para volver a los datos de ejemplo, basta con borrar los datos del sitio en el navegador.

La demo no sustituye a una instalación real: no hay login, no se comparte entre dispositivos y no tiene Google Calendar real (se simula).

## Activarla, una sola vez

1. El repositorio tiene que ser **público**. GitHub Pages en repositorios privados solo está disponible con un plan de pago de GitHub.
   - *Settings → General → Danger Zone → Change repository visibility → Make public.*
2. Elige GitHub Actions como origen de Pages:
   - *Settings → Pages → Build and deployment → Source: **GitHub Actions**.*
3. Lanza el primer despliegue:
   - *Actions → Publicar demo en GitHub Pages → Run workflow.* (O espera al siguiente cambio en `main`.)
4. Cuando termine (unos dos minutos), la demo está en:

   ```
   https://<usuario>.github.io/<repositorio>/
   ```

   El enlace exacto aparece también en el resumen del workflow, junto al paso *deploy*.

## Cómo funciona

| Pieza | Qué hace |
| --- | --- |
| `BASE_PATH=/<repositorio>/` | Vite compila la app para servirse desde esa subruta. El router, el manifiesto de la PWA y el service worker la respetan. |
| `VITE_DEMO=true` | Fuerza el backend de demostración (localStorage) aunque existan variables de Firebase. |
| `VITE_DEMO_SEED=true` | Carga el hogar de ejemplo de [`src/data/demo/seed.ts`](../src/data/demo/seed.ts) la primera vez. |
| `404.html` | Copia de `index.html`, para que los enlaces directos (por ejemplo `/tareas`) abran la app. |

El workflow no lee ninguna variable ni secreto del repositorio, así que la demo nunca toca un proyecto de Firebase real. El despliegue a Firebase ([`deploy.yml`](../.github/workflows/deploy.yml)) es independiente y sigue igual.

### Probarla en local

```bash
BASE_PATH=/homesync/ VITE_DEMO=true VITE_DEMO_SEED=true npm run build
BASE_PATH=/homesync/ npm run preview
```

Y abre http://localhost:4173/homesync/.

## En los forks

Los forks (la copia de cada hogar) no publican la demo automáticamente. Si quieres una en tu fork, sigue los pasos de arriba y lánzala a mano desde *Actions*.
