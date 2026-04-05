import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AgencyProvider } from './context/AgencyContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AgencyProvider>
        <App />
      </AgencyProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
