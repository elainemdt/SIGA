// ─────────────────────────────────────────────────────────────
// Inicio.jsx · Pantalla de bienvenida.
// Explica el flujo de calificación y ofrece accesos rápidos a cada módulo.
// Recibe "irA(id)" desde App.jsx para cambiar de pantalla.
// ─────────────────────────────────────────────────────────────
import { LayoutDashboard, Users, GraduationCap, UserRound, FolderKanban, BookOpenCheck, ClipboardList } from 'lucide-react';
import Header from '../Components/Header';
import Card from '../Components/Card';

const PASOS = [
  ['1', 'Elige la ficha', 'Selecciona el grupo que vas a calificar.'],
  ['2', 'Elige al aprendiz', 'Aparecen solo los aprendices de esa ficha.'],
  ['3', 'Elige la competencia', 'Se muestran las competencias asociadas a la ficha.'],
  ['4', 'Registra la nota', 'Escala de 0.0 a 5.0; aprueba con 3.0 o más.']
];

const MODULOS = [
  ['usuarios', 'Usuarios', 'Personas registradas en el sistema.', Users, 'pink'],
  ['aprendices', 'Aprendices', 'Registro de aprendices por ficha.', GraduationCap, 'blue'],
  ['instructores', 'Instructores', 'Responsables de la formación.', UserRound, 'violet'],
  ['fichas', 'Fichas', 'Grupos, programas y jornadas.', FolderKanban, 'orange'],
  ['competencias', 'Competencias', 'Resultados de aprendizaje a evaluar.', BookOpenCheck, 'green'],
  ['evaluaciones', 'Evaluaciones', 'Califica aprendices por ficha.', ClipboardList, 'cyan']
];

export default function Inicio({ irA }) {
  return (
    <div>
      <Header etiqueta="BIENVENIDO" titulo="Inicio" descripcion="Sistema Integral de Gestión de Aprendices.">
        <button className="secondary-button" onClick={() => irA('dashboard')}><LayoutDashboard size={16}/> Ver dashboard</button>
      </Header>

      <Card className="info-panel" titulo="¿Cómo se califica a un aprendiz?" subtitulo="Flujo del módulo de Evaluaciones" icono={ClipboardList}>
        <div className="steps-grid">
          {PASOS.map(([numero, titulo, texto]) => (
            <div className="step-item" key={numero}>
              <div className="step-number">{numero}</div>
              <div><b>{titulo}</b><small>{texto}</small></div>
            </div>
          ))}
        </div>
        <div className="info-actions">
          <button className="primary-button" onClick={() => irA('evaluaciones')}><ClipboardList size={17}/> Ir a Evaluaciones</button>
        </div>
      </Card>

      <div className="stats-grid">
        {MODULOS.map(([id, titulo, texto, Icono, color]) => (
          <button className="stat-card quick-card" key={id} onClick={() => irA(id)}>
            <div className={`stat-icon ${color}`}><Icono size={21}/></div>
            <div><strong>{titulo}</strong><small>{texto}</small></div>
          </button>
        ))}
      </div>
    </div>
  );
}
