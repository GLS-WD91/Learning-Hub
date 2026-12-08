import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/outfit/latin-400.css'
import '@fontsource/outfit/latin-500.css'
import '@fontsource/outfit/latin-600.css'
import '@fontsource/outfit/latin-700.css'
import '@fontsource/fraunces/latin-500.css'
import '@fontsource/fraunces/latin-600.css'
import '@fontsource/fraunces/latin-500-italic.css'
import './styles/global.css'
import App from './App'
import { StoreProvider } from './state/store'
import { setUpdateAvailable } from './lib/updates'

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    setUpdateAvailable(() => updateSW(true))
  },
  onRegisteredSW(swUrl, registration) {
    void swUrl
    if (!registration) return
    const check = () => {
      if (document.visibilityState === 'visible') void registration.update()
    }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
  },
})

const root = document.getElementById('root')
if (!root) throw new Error('Missing root')

createRoot(root).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)
