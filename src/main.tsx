import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker ONLY in production builds.
// In development, actively unregister any previously cached dev-sw so lazy modules always load fresh.
try {
  if (import.meta.env.PROD) {
    registerSW({
      immediate: true,
      onRegisterError() {
        // Ignore SW errors in restricted preview sandboxes
      },
    });
  } else if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => {
        reg.unregister().catch(() => {});
      });
    }).catch(() => {});
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((k) => {
          caches.delete(k).catch(() => {});
        });
      }).catch(() => {});
    }
  }
} catch {
  // Non-fatal fallback
}

createRoot(document.getElementById('root')!).render(<App />);
