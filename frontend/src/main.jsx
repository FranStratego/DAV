import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'

// Registrar PWA Service Worker (Vite PWA Plugin)
import { registerSW } from 'virtual:pwa-register'

const updateSW = registerSW({
  onNeedRefresh() {
    // Podríamos mostrar un toast aquí para que el usuario recargue
    console.log('Nueva versión disponible. Recarga para actualizar.')
  },
  onOfflineReady() {
    console.log('App lista para uso offline.')
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
