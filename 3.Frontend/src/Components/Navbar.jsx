// ─────────────────────────────────────────────────────────────
// Navbar.jsx · Barra superior fija.
// Muestra el botón de menú (solo en móvil), la ruta "SIGA > sección",
// el indicador de conexión y el avatar.
// ─────────────────────────────────────────────────────────────
import { Menu, ChevronRight } from 'lucide-react';

export default function Navbar({ seccion, onAbrirMenu }) {
  return (
    <header className="topbar">
      <button className="menu-toggle" onClick={onAbrirMenu}><Menu size={21}/></button>
      <div className="breadcrumb">SIGA <ChevronRight size={14}/> <span>{seccion}</span></div>
      <div className="topbar-right"><span className="connection-dot"/> API conectada mediante REST <div className="avatar">S</div></div>
    </header>
  );
}
