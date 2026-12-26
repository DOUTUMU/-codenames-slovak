import { createRoot } from 'react-dom/client'
import '@fontsource/sofia-sans/latin-400.css'
import '@fontsource/sofia-sans/latin-ext-400.css'
import '@fontsource/sofia-sans/latin-700.css'
import '@fontsource/sofia-sans/latin-ext-700.css'
import '@fontsource/sofia-sans-extra-condensed/latin-700.css'
import '@fontsource/sofia-sans-extra-condensed/latin-ext-700.css'
import './styles.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {})
