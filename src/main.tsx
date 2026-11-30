import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import '@/shared/scss/styles.scss';
import { App } from './app/App';

const container = document.querySelector('#root');
if (!container) throw new Error('В HTML отсутствует корневой элемент #root');
const root = ReactDOM.createRoot(container);

root.render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.VITE_REACT_APP_PUBLIC_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
