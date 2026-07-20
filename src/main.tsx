import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { hydrateFromHash } from './lib/shareState'

// Paylaşılmış bir bağlantıyla açıldıysa store'ları render öncesi doldur.
hydrateFromHash()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
