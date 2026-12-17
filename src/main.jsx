import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';

if (import.meta.env.PROD) {
  setInterval(() => {
    const t0 = performance.now();
    // eslint-disable-next-line no-debugger
    debugger;
    if (performance.now() - t0 > 100) {
      window.location.replace('https://info.gamefaktory.com');
    }
  }, 1000);
}

createRoot(document.getElementById('root')).render(<App />);
