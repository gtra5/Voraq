import { BrowserRouter } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { ToastProvider } from './context/ToastContext';
import { useAuthStore } from './stores/authStore';
import './stores/themeStore';
import SocketSync from './components/SocketSync';
import AppRoutes from './routes/AppRoutes';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

// Store-backed bootstrap replaces the old AuthProvider effects: restore the
// session on boot and react to the auth:logout event fired by the api
// interceptor (api.js). Theme state lives entirely in themeStore.
function AppBootstrap() {
  const booted = useRef(false);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    useAuthStore.getState().restoreSession();
  }, []);

  useEffect(() => {
    const handleLogout = () => useAuthStore.getState().clearAuth();
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastProvider>
        <ErrorBoundary>
          <AppBootstrap />
          <SocketSync />
          <AppRoutes />
        </ErrorBoundary>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;