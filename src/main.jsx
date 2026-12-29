import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { getSeo } from './data/seo';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Production pages are prerendered; the dev server sends an empty root.
// Unknown URLs all share one 404 page that cannot match the URL, so render fresh.
if (root.firstElementChild && !getSeo(window.location.pathname).noindex) hydrateRoot(root, app);
else createRoot(root).render(app);
