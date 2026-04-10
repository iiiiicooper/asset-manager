import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { SupabaseProvider } from './providers/SupabaseProvider'
import { ThemeProvider } from './providers/ThemeProvider'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <SupabaseProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </SupabaseProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
