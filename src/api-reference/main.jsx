import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@flipova/assets/fonts/fonts.css';
import favicon from '@flipova/assets/visuals/logos/flipova-icon-favicon.png';
import '../index.css';
import './reference.css';
import ApiReference from './ApiReference.jsx';
import { I18nProvider } from '../i18n.js';
import { followColorScheme } from '../theme.js';
import data from 'virtual:flipova-api-reference';

followColorScheme();
const icon = document.createElement('link');
Object.assign(icon, { rel: 'icon', type: 'image/png', href: favicon });
document.head.appendChild(icon);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <ApiReference reference={data.reference} snapshot={data.snapshot} />
    </I18nProvider>
  </StrictMode>,
);
