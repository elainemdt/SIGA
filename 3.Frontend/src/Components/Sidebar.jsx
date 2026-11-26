// ─────────────────────────────────────────────────────────────
// Sidebar.jsx · Menú lateral de navegación.
// Recibe la lista de opciones (items) desde App.jsx, así que para
// agregar una pantalla nueva solo se toca App.jsx, no este archivo.
// ─────────────────────────────────────────────────────────────
import { GraduationCap, X, ChevronRight, CircleHelp } from 'lucide-react';

export default function Sidebar({ items, activo, abierto, onSeleccionar, onCerrar }) {
  return (
    <>
      <aside className={`sidebar ${abierto ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={25}/></div>
          <div><strong>SIGA</strong><span>Sistema de aprendices</span></div>
          <button className="mobile-close" onClick={onCerrar}><X size={20}/></button>
        </div>
        <div className="nav-caption">MENÚ PRINCIPAL</div>
        <nav className="navigation">
          {items.map(item => {
            const Icono = item.icono;
            return (
              <button key={item.id} className={`nav-item ${activo === item.id ? 'active' : ''}`} onClick={() => onSeleccionar(item.id)}>
                <Icono size={19}/><span>{item.etiqueta}</span>{activo === item.id && <ChevronRight className="nav-arrow" size={16}/>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><div className="help-icon"><CircleHelp size={18}/></div><div><b>¿Necesitas ayuda?</b><span>Consulta la documentación del proyecto.</span></div></div>
          <div className="sidebar-version">SIGA · Proyecto formativo ADSO</div>
        </div>
      </aside>
      {abierto && <button className="overlay" onClick={onCerrar} aria-label="Cerrar menú"/>}
    </>
  );
}
