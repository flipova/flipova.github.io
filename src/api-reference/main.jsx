import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@flipova/assets/fonts/fonts.css';
import '../index.css';
import './reference.css';
import ApiReference from './ApiReference.jsx';
import { I18nProvider } from '../i18n.js';
import { followColorScheme } from '../theme.js';
import data from 'virtual:flipova-api-reference';

followColorScheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <ApiReference reference={data.reference} snapshot={data.snapshot} />
    </I18nProvider>
  </StrictMode>,
);
