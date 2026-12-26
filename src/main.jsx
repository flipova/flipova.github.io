import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@flipova/assets/fonts/fonts.css';
import './index.css';
import App from './App.jsx';
import { I18nProvider } from './i18n.js';
import { followColorScheme } from './theme.js';

// The theme is on the page before the first paint: no flash of the wrong colours.
followColorScheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
);
