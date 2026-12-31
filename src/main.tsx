import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { watchPage } from '@/booth/connection';
import { App } from './App';
import '@fontsource/gowun-dodum';
import '@fontsource/jua';
import './styles/global.css';

watchPage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
