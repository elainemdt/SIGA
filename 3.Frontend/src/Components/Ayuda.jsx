// ─────────────────────────────────────────────────────────────
// Ayuda.jsx · Botón flotante de ayuda (fuera del menú de navegación).
// Al pulsarlo muestra el mismo mensaje que antes tenía el menú lateral.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { CircleHelp, X } from 'lucide-react';

export default function Ayuda() {
  const [abierta, setAbierta] = useState(false);
  const caja = useRef(null);

  useEffect(() => {
    if (!abierta) return;
    const fuera = (e) => { if (caja.current && !caja.current.contains(e.target)) setAbierta(false); };
    const tecla = (e) => { if (e.key === 'Escape') setAbierta(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla); };
  }, [abierta]);

  return (
    <div className="help-float" ref={caja}>
      {abierta && (
        <div className="help-popover" role="dialog" aria-label="Ayuda">
          <div className="help-icon"><CircleHelp size={22}/></div>
          <div><b>¿Necesitas ayuda?</b><span>Consulta la documentación del proyecto.</span></div>
          <button className="help-close" onClick={() => setAbierta(false)} aria-label="Cerrar ayuda"><X size={16}/></button>
        </div>
      )}
      <button className="help-button" onClick={() => setAbierta(!abierta)} aria-label="Ayuda" aria-expanded={abierta}>
        <CircleHelp size={22}/><span>Ayuda</span>
      </button>
    </div>
  );
}
