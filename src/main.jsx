import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// This is the entry point of the React app.
// It finds the <div id="root"> in index.html and renders our App component inside it.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if ('serviceWorker' in navigator) {
  const appBase = import.meta.env.BASE_URL
  navigator.serviceWorker.register(`${appBase}sw.js`, { scope: appBase }).catch(() => {
    // Notifications fall back to the browser page API where available.
  })
}
