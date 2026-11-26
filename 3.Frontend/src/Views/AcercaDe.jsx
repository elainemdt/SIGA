// ─────────────────────────────────────────────────────────────
// AcercaDe.jsx · Información del proyecto: qué es SIGA, tecnologías
// y reglas principales. Es una pantalla estática (no consulta el backend).
// ─────────────────────────────────────────────────────────────
import { Info, Layers } from 'lucide-react';
import Header from '../Components/Header';
import Card from '../Components/Card';

const DATOS = [
  ['Versión', '1.0.0'],
  ['Programa', 'Análisis y Desarrollo de Software · SENA'],
  ['Frontend', 'React + Vite'],
  ['Backend', 'Java 21 + Spring Boot 3.3'],
  ['Base de datos', 'MySQL 8'],
  ['Comunicación', 'API REST (JSON)'],
  ['Escala de calificación', '0.0 a 5.0'],
  ['Nota aprobatoria', '3.0 o más'],
  ['Autenticación', 'No implementada (prototipo educativo)']
];

const MODULOS = [
  ['Usuarios', 'Personas registradas en el sistema.'],
  ['Aprendices', 'Cada aprendiz pertenece a una ficha.'],
  ['Instructores', 'Responsables de la formación y de evaluar.'],
  ['Fichas', 'Grupos con programa, jornada, instructor líder y competencias.'],
  ['Competencias', 'Resultados de aprendizaje de cada programa.'],
  ['Evaluaciones', 'Notas por aprendiz y competencia, registradas por ficha.']
];

export default function AcercaDe() {
  return (
    <div>
      <Header etiqueta="INFORMACIÓN" titulo="Acerca de SIGA" descripcion="Conoce el propósito y las tecnologías del sistema."/>

      <Card className="info-panel" titulo="Sobre el proyecto" subtitulo="Sistema Integral de Gestión de Aprendices" icono={Info}>
        <p className="about-text">
          SIGA permite administrar usuarios, aprendices, instructores, fichas y competencias, y registrar las
          evaluaciones de los aprendices. Para calificar se elige primero la ficha y luego el aprendiz de esa ficha.
        </p>
        <div className="detail-grid">
          {DATOS.map(([etiqueta, valor]) => <div className="detail-item" key={etiqueta}><span>{etiqueta}</span><b>{valor}</b></div>)}
        </div>
      </Card>

      <Card className="info-panel" titulo="Módulos del sistema" subtitulo="Lo que puedes gestionar" icono={Layers}>
        <div className="mini-list">
          {MODULOS.map(([titulo, texto]) => <div className="mini-row" key={titulo}><div><b>{titulo}</b><small>{texto}</small></div></div>)}
        </div>
      </Card>
    </div>
  );
}
