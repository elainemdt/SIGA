// ─────────────────────────────────────────────────────────────
// Navbar.jsx · Barra de navegación superior fija.
//   • Marca del sistema (mismo ícono de siempre).
//   • Botones del menú principal: ícono arriba, texto abajo.
//   • Botón "Más" con menú desplegable (ej.: "Acerca de").
//   • Indicador de conexión con la API.
// Recibe las opciones desde App.jsx: para agregar una pantalla solo se toca App.jsx.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { GraduationCap, Ellipsis, ChevronDown, Menu, X } from 'lucide-react';

export default function Navbar({ items, extras, activo, onSeleccionar }) {
  const [abierto, setAbierto] = useState(false);
  const [movil, setMovil] = useState(false); // menú desplegable en pantallas pequeñas
  const contenedor = useRef(null);

  // Cierra el menú "Más" al hacer clic fuera o al pulsar Escape.
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e) => { if (contenedor.current && !contenedor.current.contains(e.target)) setAbierto(false); };
    const tecla = (e) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla); };
  }, [abierto]);

  useEffect(() => {
    if (!movil) return;
    const tecla = (e) => { if (e.key === 'Escape') setMovil(false); };
    const ancho = () => { if (window.innerWidth > 1050) setMovil(false); };
    document.addEventListener('keydown', tecla);
    window.addEventListener('resize', ancho);
    return () => { document.removeEventListener('keydown', tecla); window.removeEventListener('resize', ancho); };
  }, [movil]);

  // Elegir una opción: navega y cierra los menús.
  const elegir = (id) => { setMovil(false); setAbierto(false); onSeleccionar(id); };

  const masActivo = extras.some(e => e.id === activo);

  return (
    <header className="topbar">
      <div className="brand" onClick={() => elegir('dashboard')} aria-label="Ir al Dashboard" title="Ir al Dashboard">
        <div className="brand-mark"><GraduationCap size={26}/></div>
        <div><strong>SIGA</strong><span>Sistema Integral de Gestion de aprendices</span></div>
      </div>

      <div className="topbar-right"><span className="connection-dot"/><span className="connection-text">API conectada mediante REST</span></div>

      <button className="menu-toggle" aria-label={movil ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={movil} aria-controls="menu-principal" onClick={() => setMovil(!movil)}>
        {movil ? <X size={24}/> : <Menu size={24}/>}
      </button>

      <nav id="menu-principal" className={`topnav ${movil ? 'open' : ''}`} aria-label="Menú principal">
        {items.map(item => {
          const Icono = item.icono;
          return (
            <button key={item.id} className={`topnav-item ${activo === item.id ? 'active' : ''}`} onClick={() => elegir(item.id)}>
              <Icono size={21}/><span>{item.etiqueta}</span>
            </button>
          );
        })}

        {/* En pantallas pequeñas las opciones de "Más" salen como botones normales del menú */}
        {extras.map(e => {
          const Icono = e.icono;
          return (
            <button key={`m-${e.id}`} className={`topnav-item extra-movil ${activo === e.id ? 'active' : ''}`} onClick={() => elegir(e.id)}>
              <Icono size={21}/><span>{e.etiqueta}</span>
            </button>
          );
        })}

        <div className="more-wrap" ref={contenedor}>
          <button className={`topnav-item ${masActivo || abierto ? 'active' : ''}`} aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
            <Ellipsis size={21}/><span>Más <ChevronDown size={13} className={abierto ? 'chev-open' : ''}/></span>
          </button>
          {abierto && (
            <div className="dropdown" role="menu">
              {extras.map(e => {
                const Icono = e.icono;
                return (
                  <button key={e.id} role="menuitem" className={`dropdown-item ${activo === e.id ? 'active' : ''}`} onClick={() => elegir(e.id)}>
                    <Icono size={19}/>{e.etiqueta}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
