import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              className: '!rounded-xl !shadow-lg',
              style: {
                background: 'rgba(255,255,255,0.98)',
                color: '#0f172a',
                border: '1px solid rgb(226, 232, 240)',
              },
              success: { iconTheme: { primary: '#14b8a6', secondary: 'white' } },
              error: { iconTheme: { primary: '#f43f5e', secondary: 'white' } },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
)
