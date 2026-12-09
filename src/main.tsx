import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { requestPersistentStorage } from './lib/persist'
import { applyTheme, getTheme } from './lib/theme'
import './index.css'

applyTheme(getTheme())

// After an app update, an old open copy may try to load a piece of code (e.g. the map)
// that the new version replaced. Reloading picks up the new version instead of failing.
window.addEventListener('vite:preloadError', () => window.location.reload())
void requestPersistentStorage()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* HashRouter (#/library) works on GitHub Pages and offline without server setup */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
