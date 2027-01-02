import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ToastProvider } from './components/Toast'
import { StoreProvider } from './state/store'
import '@fontsource/young-serif/400.css'
import '@fontsource-variable/dm-sans/index.css'
// The Mavera design system: tokens first, then the component stylesheet.
import './ds/tokens.css'
import './ds/mavera.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </StoreProvider>
  </StrictMode>,
)
