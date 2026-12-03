// ─────────────────────────────────────────────────────────────
// Evaluaciones.jsx · Módulo de evaluaciones (/api/evaluaciones).
//
// FLUJO PARA CALIFICAR (por ficha):
//   1. Se elige la FICHA.
//   2. Se cargan solo los APRENDICES de esa ficha (GET /api/aprendices/ficha/{id})
//      y se elige a quién se va a calificar.
//   3. Se elige la COMPETENCIA (solo las asociadas a esa ficha).
//   4. El instructor evaluador se propone automáticamente (el líder de la ficha),
//      se pone la fecha, la nota (0.0 – 5.0) y las observaciones.
//
// Datos: id, aprendiz, competencia, instructor evaluador, fecha, calificación, observaciones
// y resultado (Aprobada si la nota es 3.0 o más). Se puede filtrar por aprendiz y por competencia.
//
// El backend recibe lo mismo de siempre (aprendizId, competenciaId, instructorId,
// calificacion, observaciones, fecha): la ficha solo sirve para filtrar las listas.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { ConfirmacionEliminar, Detalle } from '../Components/Formulario';
import { evaluacionService } from '../Services/evaluacionService';
import { fichaService } from '../Services/fichaService';
import { instructorService } from '../Services/instructorService';
import { aprendizService } from '../Services/aprendizService';
import { hoy, nombreCompleto } from '../Utils/catalogos';

const nombre = nombreCompleto;

const NOTA_MINIMA = 3.0; // nota mínima aprobatoria (escala 0.0 a 5.0)
const resultadoDe = (e) => (e.calificacion === null || e.calificacion === undefined || e.calificacion === '' ? '' : Number(e.calificacion) >= NOTA_MINIMA ? 'Aprobada' : 'No aprobada');

const vacio = () => ({ fichaId: '', aprendizId: '', competenciaId: '', instructorId: '', fecha: hoy(), calificacion: '', observaciones: '' });

const COLUMNAS = [
  { clave: 'id', etiqueta: 'ID' },
  { clave: 'aprendiz', etiqueta: 'Aprendiz', render: e => nombre(e.aprendiz) },
  { clave: 'ficha', etiqueta: 'Ficha', render: e => e.aprendiz?.ficha?.numeroFicha },
  { clave: 'competencia', etiqueta: 'Competencia', render: e => e.competencia && `${e.competencia.codigo} · ${e.competencia.nombre}` },
  { clave: 'instructor', etiqueta: 'Instructor', render: e => nombre(e.instructor) },
  { clave: 'fecha', etiqueta: 'Fecha' },
  { clave: 'calificacion', etiqueta: 'Nota', tipo: 'nota' },
  { clave: 'resultado', etiqueta: 'Resultado', tipo: 'resultado', render: resultadoDe },
  { clave: 'observaciones', etiqueta: 'Observaciones' }
];

const aFormulario = (e) => ({
  fichaId: e.aprendiz?.ficha?.id || '',
  aprendizId: e.aprendiz?.id || '',
  competenciaId: e.competencia?.id || '',
  instructorId: e.instructor?.id || '',
  fecha: e.fecha || hoy(),
  calificacion: e.calificacion ?? '',
  observaciones: e.observaciones || ''
});

// El backend NO recibe fichaId; los ids y la nota deben ser números.
const aPayload = (form) => ({
  aprendizId: Number(form.aprendizId),
  competenciaId: Number(form.competenciaId),
  instructorId: Number(form.instructorId),
  calificacion: Number(form.calificacion),
  observaciones: form.observaciones,
  fecha: form.fecha
});

export default function Evaluaciones({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [fichas, setFichas] = useState([]);
  const [instructores, setInstructores] = useState([]);
  const [aprendicesFicha, setAprendicesFicha] = useState([]);       // aprendices de la ficha elegida
  const [cargandoAprendices, setCargandoAprendices] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [filtroAprendiz, setFiltroAprendiz] = useState('');
  const [filtroCompetencia, setFiltroCompetencia] = useState('');
  const fichaPedida = useRef(null); // evita mostrar la respuesta de una ficha anterior si el usuario cambia rápido

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [evaluaciones, listaFichas, listaInstructores] = await Promise.all([
        evaluacionService.listar(), fichaService.listar(), instructorService.listar()
      ]);
      setRegistros(Array.isArray(evaluaciones) ? evaluaciones : []);
      setFichas(Array.isArray(listaFichas) ? listaFichas : []);
      setInstructores(Array.isArray(listaInstructores) ? listaInstructores : []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargando(false); }
  }, [notificar]);

  useEffect(() => { cargar(); }, [cargar]);

  // Paso 2 del flujo: trae los aprendices de la ficha elegida.
  const cargarAprendices = async (fichaId) => {
    fichaPedida.current = String(fichaId || '');
    setAprendicesFicha([]);
    if (!fichaId) { setCargandoAprendices(false); return; }
    setCargandoAprendices(true);
    try {
      const datos = await aprendizService.listarPorFicha(fichaId);
      if (fichaPedida.current === String(fichaId)) setAprendicesFicha(Array.isArray(datos) ? datos : []);
    } catch (error) { notificar('error', error.message); }
    finally { if (fichaPedida.current === String(fichaId)) setCargandoAprendices(false); }
  };

  // Campos del formulario. Es una función porque dependen de la ficha elegida.
  const campos = (form) => {
    const ficha = fichas.find(f => String(f.id) === String(form.fichaId));
    const competencias = [...(ficha?.competencias || [])];
    // Al editar, si la competencia ya no pertenece a la ficha, se conserva para no perder el dato.
    const actual = formulario?.editando?.competencia;
    if (actual && String(form.competenciaId) === String(actual.id) && !competencias.some(c => c.id === actual.id)) competencias.push(actual);

    let ayudaAprendiz = 'Selecciona primero una ficha.';
    if (form.fichaId) {
      if (cargandoAprendices) ayudaAprendiz = 'Cargando aprendices de la ficha...';
      else if (aprendicesFicha.length === 0) ayudaAprendiz = 'Esta ficha todavía no tiene aprendices registrados.';
      else ayudaAprendiz = `${aprendicesFicha.length} ${aprendicesFicha.length === 1 ? 'aprendiz' : 'aprendices'} en esta ficha.`;
    }

    let ayudaCompetencia = 'Se muestran las competencias de la ficha elegida.';
    if (form.fichaId && competencias.length === 0) ayudaCompetencia = 'Esta ficha no tiene competencias asociadas. Agrégalas en el módulo Fichas.';

    return [
      { nombre: 'fichaId', etiqueta: 'Ficha', tipo: 'select', requerido: true, ancho: 'completo',
        opciones: fichas.map(f => ({ valor: f.id, etiqueta: `${f.numeroFicha} · ${f.programa}${f.estado === 'ACTIVA' ? '' : ` (${f.estado})`}` })),
        ayuda: 'Paso 1: elige la ficha. Luego podrás escoger al aprendiz que vas a calificar.' },
      { nombre: 'aprendizId', etiqueta: 'Aprendiz', tipo: 'select', requerido: true,
        deshabilitado: !form.fichaId || cargandoAprendices,
        opciones: aprendicesFicha.map(a => ({ valor: a.id, etiqueta: `${nombre(a)} · ${a.numeroDocumento}${a.estado === 'ACTIVO' ? '' : ` (${a.estado})`}` })),
        ayuda: ayudaAprendiz },
      { nombre: 'competenciaId', etiqueta: 'Competencia', tipo: 'select', requerido: true,
        deshabilitado: !form.fichaId,
        opciones: competencias.map(c => ({ valor: c.id, etiqueta: `${c.codigo} · ${c.nombre}` })),
        ayuda: ayudaCompetencia },
      { nombre: 'instructorId', etiqueta: 'Instructor evaluador', tipo: 'select', requerido: true,
        opciones: instructores.map(i => ({ valor: i.id, etiqueta: nombre(i) })),
        ayuda: 'Por defecto se propone el instructor líder de la ficha.' },
      { nombre: 'fecha', etiqueta: 'Fecha de evaluación', tipo: 'date', requerido: true },
      { nombre: 'calificacion', etiqueta: 'Calificación (0.0 a 5.0)', tipo: 'number', requerido: true,
        min: 0, max: 5, step: 0.1, ayuda: 'La nota mínima aprobatoria es 3.0.' },
      { nombre: 'observaciones', etiqueta: 'Observaciones', tipo: 'textarea' }
    ];
  };

  // Cuando cambia la ficha: carga sus aprendices, limpia lo dependiente y propone instructor/competencia.
  const alCambiar = (campo, valor) => {
    if (campo !== 'fichaId') return null;
    cargarAprendices(valor);
    const ficha = fichas.find(f => String(f.id) === String(valor));
    const unica = ficha?.competencias?.length === 1 ? ficha.competencias[0].id : '';
    return { aprendizId: '', competenciaId: unica, instructorId: ficha?.instructorLider?.id ?? '' };
  };

  const crear = () => { cargarAprendices(null); setFormulario({ editando: null }); };
  const editar = (item) => { cargarAprendices(item.aprendiz?.ficha?.id); setFormulario({ editando: item }); };
  const cerrar = () => { setFormulario(null); setAprendicesFicha([]); };

  const guardar = async (form) => {
    const { editando } = formulario;
    try {
      if (editando) await evaluacionService.actualizar(editando.id, aPayload(form));
      else await evaluacionService.crear(aPayload(form));
      cerrar();
      notificar('success', editando ? 'Registro actualizado correctamente.' : 'Registro guardado correctamente en la base de datos.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const eliminar = (item) => {
    setConfirmacion({
      mensaje: `¿Deseas eliminar "${`la evaluación de ${nombre(item.aprendiz) || `#${item.id}`}`}"? Esta acción no se puede deshacer.`,
      ejecutar: async () => {
        try {
          await evaluacionService.eliminar(item.id);
          setConfirmacion(null);
          notificar('success', 'Registro eliminado correctamente.');
          await cargar();
        } catch (error) {
          setConfirmacion(null);
          notificar('error', error.message);
        }
      }
    });
  };

  // Opciones de los filtros: solo aprendices y competencias que ya tienen evaluaciones.
  const unicos = (obtener, etiqueta) => {
    const mapa = new Map();
    registros.forEach(e => { const x = obtener(e); if (x) mapa.set(String(x.id), etiqueta(x)); });
    return [...mapa.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  };
  const aprendicesConNota = unicos(e => e.aprendiz, nombre);
  const competenciasConNota = unicos(e => e.competencia, c => `${c.codigo} · ${c.nombre}`);
  const visibles = registros.filter(e =>
    (!filtroAprendiz || String(e.aprendiz?.id) === filtroAprendiz) &&
    (!filtroCompetencia || String(e.competencia?.id) === filtroCompetencia));

  const filtros = (
    <>
      <select className="filter-select" aria-label="Filtrar por aprendiz" value={filtroAprendiz} onChange={e => setFiltroAprendiz(e.target.value)}>
        <option value="">Todos los aprendices</option>
        {aprendicesConNota.map(([id, texto]) => <option key={id} value={id}>{texto}</option>)}
      </select>
      <select className="filter-select" aria-label="Filtrar por competencia" value={filtroCompetencia} onChange={e => setFiltroCompetencia(e.target.value)}>
        <option value="">Todas las competencias</option>
        {competenciasConNota.map(([id, texto]) => <option key={id} value={id}>{texto}</option>)}
      </select>
    </>
  );

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de evaluaciones" descripcion="Califica por ficha: elige la ficha, el aprendiz y la competencia a evaluar.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Calificar aprendiz</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={visibles} cargando={cargando} filtros={filtros}
        onRefrescar={cargar} onCrear={crear} onVer={setDetalle} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="evaluación" editando={!!formulario.editando} campos={campos} alCambiar={alCambiar}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : vacio()}
          onGuardar={guardar} notificar={notificar} onCerrar={cerrar}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
      {confirmacion && <ConfirmacionEliminar mensaje={confirmacion.mensaje} onConfirmar={confirmacion.ejecutar} onCancelar={() => setConfirmacion(null)}/>}
    </section>
  );
}
