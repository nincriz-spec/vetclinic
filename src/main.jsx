import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './account/AuthContext.jsx';
import App from './App.jsx';
import CrashScreen from './components/CrashScreen.jsx';
import { registerServiceWorker } from './utils/push.js';
import './styles/site.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CrashScreen>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
    </CrashScreen>
  </StrictMode>,
);

registerServiceWorker();
