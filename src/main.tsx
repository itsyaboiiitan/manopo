import { registerSW } from 'virtual:pwa-register';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register service worker for offline-first PWA behavior with auto updates.
registerSW({
  immediate: true,
});

createRoot(document.getElementById('root')!).render(<App />);
