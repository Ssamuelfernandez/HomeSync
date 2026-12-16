import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { loadBackend } from './data'
import './index.css'
import { BackendProvider, HouseholdProvider, ScopeProvider, SessionProvider } from './state/app'

const root = createRoot(document.getElementById('root')!)

loadBackend().then((backend) => {
  root.render(
    <StrictMode>
      <BackendProvider backend={backend}>
        <SessionProvider>
          <HouseholdProvider>
            <ScopeProvider>
              <App />
            </ScopeProvider>
          </HouseholdProvider>
        </SessionProvider>
      </BackendProvider>
    </StrictMode>,
  )
})
