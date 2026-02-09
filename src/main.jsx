import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ClerkProvider } from '@clerk/clerk-react'
import { dark } from '@clerk/themes'
import { BrowserRouter } from 'react-router-dom'

// ✅ Vite requires the VITE_ prefix to expose this to the browser
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  // This is what triggers your black screen error
  throw new Error("Missing Publishable Key. Check your .env.local file!")
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* ClerkProvider wraps the app to handle auth globally */}
      <ClerkProvider 
        publishableKey={publishableKey} 
        appearance={{ baseTheme: dark }}
      >
        <App />
      </ClerkProvider>
    </BrowserRouter>
  </React.StrictMode>,
)