// ─────────────────────────────────────────────────────────────
// App.jsx · Componente raíz. Arma el layout (Navbar superior + contenido + Footer)
// y decide qué vista mostrar según la opción elegida en el menú.
//
// Para agregar una pantalla nueva:
//   1) crea Views/MiVista.jsx   2) impórtala aquí   3) súmala a MENU (o a EXTRAS) y a VISTAS.
// ─────────────────────────────────────────────────────────────
import { useCallback, useRef, useState } from 'react';
import {
  LayoutDashboard, Users, GraduationCap, UserRound, FolderKanban,
  BookOpenCheck, ClipboardList, Info
} from 'lucide-react';

import Navbar from './Components/Navbar';
import Footer from './Components/Footer';
import Ayuda from './Components/Ayuda';
import { Toast } from './Components/Formulario';

import Dashboard from './Views/Dashboard';
import Usuarios from './Views/Usuarios';
import Aprendices from './Views/Aprendices';
import Instructores from './Views/Instructores';
import Fichas from './Views/Fichas';
import Competencias from './Views/Competencias';
import Evaluaciones from './Views/Evaluaciones';
import AcercaDe from './Views/AcercaDe';

// Botones del menú principal, en la barra superior (el orden aquí es el orden en pantalla).
const MENU = [
  { id: 'dashboard', etiqueta: 'Dashboard', icono: LayoutDashboard },
  { id: 'usuarios', etiqueta: 'Usuarios', icono: Users },
  { id: 'aprendices', etiqueta: 'Aprendices', icono: GraduationCap },
  { id: 'instructores', etiqueta: 'Instructores', icono: UserRound },
  { id: 'fichas', etiqueta: 'Fichas', icono: FolderKanban },
  { id: 'competencias', etiqueta: 'Competencias', icono: BookOpenCheck },
  { id: 'evaluaciones', etiqueta: 'Evaluaciones', icono: ClipboardList }
];

// Opciones del menú desplegable "Más".
const EXTRAS = [
  { id: 'acerca', etiqueta: 'Acerca de', icono: Info }
];

// Relaciona cada id del menú con su vista.
const VISTAS = {
  dashboard: Dashboard,
  usuarios: Usuarios,
  aprendices: Aprendices,
  instructores: Instructores,
  fichas: Fichas,
  competencias: Competencias,
  evaluaciones: Evaluaciones,
  acerca: AcercaDe
};

export default function App() {
  const [activa, setActiva] = useState('dashboard');
  const [aviso, setAviso] = useState(null);
  const temporizador = useRef(null);

  // Muestra un aviso (toast) de éxito o error durante 4,5 segundos.
  // useCallback lo mantiene estable para que las vistas no recarguen datos sin necesidad.
  const notificar = useCallback((tipo, mensaje) => {
    setAviso({ tipo, mensaje });
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), 4500);
  }, []);

  const irA = (id) => setActiva(id);

  const Vista = VISTAS[activa];

  return (
    <div className="app-shell">
      <Navbar items={MENU} extras={EXTRAS} activo={activa} onSeleccionar={irA}/>
      <main className="main-area">
        <section className="page-content">
          {/* key={activa}: al cambiar de pantalla la vista se reinicia (búsqueda, modales, etc.) */}
          <Vista key={activa} notificar={notificar} irA={irA}/>
        </section>
        <Footer/>
      </main>
      <Ayuda/>
      <Toast aviso={aviso} onCerrar={() => setAviso(null)}/>
    </div>
  );
}
