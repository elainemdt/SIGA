// ─────────────────────────────────────────────────────────────
// main.jsx · Punto de entrada de React: monta <App /> en el <div id="root">
// de index.html e importa TODOS los estilos en un orden fijo.
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

import './index.css';              // fuente, variables y reset (siempre primero)
import './styles/global.css';      // botones, tarjetas, encabezado de página, footer
import './App.css';                // layout general
import './styles/Navbar.css';
import './styles/Sidebar.css';
import './styles/Dashboard.css';
import './styles/Tablas.css';
import './styles/Formularios.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
);
