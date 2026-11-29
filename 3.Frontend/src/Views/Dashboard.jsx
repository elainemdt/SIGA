// ─────────────────────────────────────────────────────────────
// Dashboard.jsx · Resumen general con indicadores del backend:
//   /api/dashboard/resumen, /aprendices-por-ficha y /ultimas-evaluaciones.
// Muestra totales de aprendices, aprendices activos, instructores, fichas, competencias y evaluaciones.
// Cada vez que se entra a esta vista se vuelven a consultar los datos.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import {
  GraduationCap, UserRound, FolderKanban, BookOpenCheck, ClipboardList, Users,
  RefreshCw, LoaderCircle, CircleAlert, ChartNoAxesColumn, CalendarDays, UserCheck
} from 'lucide-react';
import Header from '../Components/Header';
import Card, { StatCard } from '../Components/Card';
import { dashboardService } from '../Services/dashboardService';
import { aprendizService } from '../Services/aprendizService';

const nombre = (p) => (p ? `${p.nombres || ''} ${p.apellidos || ''}`.trim() : '—');

export default function Dashboard({ notificar }) {
  const [resumen, setResumen] = useState(null);
  const [porFicha, setPorFicha] = useState([]);
  const [recientes, setRecientes] = useState([]);
  const [activos, setActivos] = useState(0);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [datosResumen, datosFichas, datosRecientes, aprendices] = await Promise.all([
        dashboardService.resumen(), dashboardService.aprendicesPorFicha(), dashboardService.ultimasEvaluaciones(),
        aprendizService.listar().catch(() => null)
      ]);
      // Aprendices activos: se usa el dato del backend si lo trae; si no, se cuentan en la lista real de aprendices.
      setActivos(datosResumen?.aprendicesActivos ?? (Array.isArray(aprendices) ? aprendices.filter(a => String(a.estado).toUpperCase() === 'ACTIVO').length : 0));
      setResumen(datosResumen);
      setPorFicha(datosFichas || []);
      setRecientes(datosRecientes || []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargando(false); }
  }, [notificar]);

  useEffect(() => { cargar(); }, [cargar]);

  const promedio = Number(resumen?.promedioGeneral || 0);
  const indicadores = resumen ? [
    ['Aprendices', resumen.totalAprendices, GraduationCap, 'blue'],
    ['Aprendices activos', activos, UserCheck, 'green', 'Con estado ACTIVO'],
    ['Instructores', resumen.totalInstructores, UserRound, 'teal'],
    ['Fichas', resumen.totalFichas, FolderKanban, 'sky'],
    ['Competencias', resumen.totalCompetencias, BookOpenCheck, 'lime'],
    ['Evaluaciones', resumen.totalEvaluaciones, ClipboardList, 'cyan'],
    ['Usuarios', resumen.totalUsuarios, Users, 'indigo']
  ] : [];

  return (
    <div>
      <Header className="dashboard-heading" etiqueta="RESUMEN GENERAL" titulo="Dashboard" descripcion="Bienvenido al Sistema Integral de Gestión de Aprendices.">
        <button className="secondary-button" onClick={cargar}><RefreshCw size={16}/> Actualizar datos</button>
      </Header>

      {cargando && !resumen ? (
        <div className="loading-state dashboard-loading"><LoaderCircle className="spin" size={25}/> Consultando indicadores del backend...</div>
      ) : resumen ? (
        <>
          <div className="stats-grid">
            {indicadores.map(([etiqueta, valor, icono, color, nota]) => <StatCard key={etiqueta} etiqueta={etiqueta} valor={valor} icono={icono} color={color} nota={nota}/>)}
          </div>

          <div className="dashboard-lower">
            <Card className="dashboard-panel" titulo="Resumen de evaluaciones" subtitulo="Resultados calculados desde la base de datos" icono={ChartNoAxesColumn}>
              <div className="average-block">
                <span>Promedio general</span>
                <strong>{promedio.toFixed(2)}<small> / 5.0</small></strong>
                <div className="progress-track"><div style={{ width: `${Math.min(100, Math.max(0, (promedio / 5) * 100))}%` }}/></div>
              </div>
              <div className="approval-grid">
                <div><span className="approval-dot green-dot"/><div><b>{resumen.evaluacionesAprobadas ?? 0}</b><small>Aprobadas (3.0 o más)</small></div></div>
                <div><span className="approval-dot red-dot"/><div><b>{resumen.evaluacionesNoAprobadas ?? 0}</b><small>No aprobadas</small></div></div>
              </div>
            </Card>

            <Card className="dashboard-panel" titulo="Aprendices por ficha" subtitulo="Distribución de aprendices" icono={Users}>
              {porFicha.length ? (
                <div className="mini-list">
                  {porFicha.map((f, i) => (
                    <div className="mini-row" key={`${f.numeroFicha}-${i}`}>
                      <div><b>Ficha {f.numeroFicha}</b><small>{f.programa}</small></div>
                      <strong>{f.totalAprendices}</strong>
                    </div>
                  ))}
                </div>
              ) : <div className="mini-empty">No hay aprendices asociados a fichas.</div>}
            </Card>
          </div>

          <Card className="recent-panel" titulo="Últimas evaluaciones" subtitulo="Registros recientes del sistema" icono={CalendarDays}>
            {recientes.length ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Aprendiz</th><th>Competencia</th><th>Instructor</th><th>Fecha</th><th>Calificación</th><th>Resultado</th></tr></thead>
                  <tbody>
                    {recientes.map(e => (
                      <tr key={e.id}>
                        <td>{nombre(e.aprendiz)}</td>
                        <td>{e.competencia?.nombre || '—'}</td>
                        <td>{nombre(e.instructor)}</td>
                        <td>{e.fecha || '—'}</td>
                        <td><b className="grade-value">{Number(e.calificacion || 0).toFixed(1)}</b></td>
                        <td><span className={`status-pill ${Number(e.calificacion) >= 3 ? 'status-green' : 'status-red'}`}>{Number(e.calificacion) >= 3 ? 'Aprobada' : 'No aprobada'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="mini-empty">Todavía no hay evaluaciones registradas.</div>}
          </Card>
        </>
      ) : (
        <div className="empty-state">
          <CircleAlert size={28}/>
          <h3>No se pudo cargar el dashboard</h3>
          <p>Comprueba que el backend y la base de datos estén funcionando.</p>
          <button className="primary-button" onClick={cargar}><RefreshCw size={16}/> Reintentar</button>
        </div>
      )}
    </div>
  );
}
