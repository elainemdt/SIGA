// ─────────────────────────────────────────────────────────────
// Fichas.jsx · Módulo de gestión de fichas (/api/fichas).
// Datos: id, número, programa, fechas de inicio y fin, jornada, estado e instructor responsable.
// Al ver el detalle también se consultan los aprendices asociados.
// Una ficha tiene un instructor líder y varias competencias asociadas
// (por eso se consultan también /api/instructores y /api/competencias).
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { ConfirmacionEliminar, Detalle, ListaRelacionada } from '../Components/Formulario';
import { fichaService } from '../Services/fichaService';
import { instructorService } from '../Services/instructorService';
import { competenciaService } from '../Services/competenciaService';
import { aprendizService } from '../Services/aprendizService';
import { nombreCompleto } from '../Utils/catalogos';

const VACIO = { numeroFicha: '', programa: '', fechaInicio: '', fechaFin: '', jornada: 'DIURNA', estado: 'ACTIVA', instructorId: '', competenciaIds: [] };

const nombreInstructor = nombreCompleto;

const COLUMNAS = [
  { clave: 'id', etiqueta: 'ID' },
  { clave: 'numeroFicha', etiqueta: 'Número' },
  { clave: 'programa', etiqueta: 'Programa' },
  { clave: 'fechaInicio', etiqueta: 'Inicio' },
  { clave: 'fechaFin', etiqueta: 'Finalización' },
  { clave: 'jornada', etiqueta: 'Jornada' },
  { clave: 'instructorLider', etiqueta: 'Instructor líder', render: f => nombreInstructor(f.instructorLider) },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' },
  { clave: 'competencias', etiqueta: 'Competencias', render: f => (f.competencias || []).map(c => c.nombre).join(', ') }
];

const aFormulario = (f) => ({
  numeroFicha: f.numeroFicha || '', programa: f.programa || '', fechaInicio: f.fechaInicio || '', fechaFin: f.fechaFin || '', jornada: f.jornada || 'DIURNA', estado: f.estado || 'ACTIVA',
  instructorId: f.instructorLider?.id || '', competenciaIds: (f.competencias || []).map(c => String(c.id))
});

// El backend espera ids numéricos.
const aPayload = (form) => ({
  ...form,
  instructorId: Number(form.instructorId),
  competenciaIds: (form.competenciaIds || []).map(Number)
});

export default function Fichas({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [instructores, setInstructores] = useState([]);
  const [competencias, setCompetencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [aprendicesFicha, setAprendicesFicha] = useState([]);
  const [cargandoAprendices, setCargandoAprendices] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [fichas, listaInstructores, listaCompetencias] = await Promise.all([
        fichaService.listar(), instructorService.listar(), competenciaService.listar()
      ]);
      setRegistros(Array.isArray(fichas) ? fichas : []);
      setInstructores(Array.isArray(listaInstructores) ? listaInstructores : []);
      setCompetencias(Array.isArray(listaCompetencias) ? listaCompetencias : []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargando(false); }
  }, [notificar]);

  useEffect(() => { cargar(); }, [cargar]);

  // Función (y no arreglo) porque la fecha de finalización depende de la fecha de inicio.
  const campos = (form) => [
    { nombre: 'numeroFicha', etiqueta: 'Número de ficha', tipo: 'text', requerido: true, inputMode: 'numeric', maxLength: 20 },
    { nombre: 'programa', etiqueta: 'Programa de formación', tipo: 'text', requerido: true, maxLength: 150, placeholder: 'Ej. Análisis y Desarrollo de Software', ayuda: 'Solo letras y espacios.' },
    { nombre: 'fechaInicio', etiqueta: 'Fecha de inicio', tipo: 'date', requerido: true },
    { nombre: 'fechaFin', etiqueta: 'Fecha de finalización', tipo: 'date', requerido: true, min: form.fechaInicio || undefined,
      ayuda: 'No puede ser anterior a la fecha de inicio.' },
    { nombre: 'jornada', etiqueta: 'Jornada', tipo: 'select', requerido: true, opciones: ['DIURNA', 'NOCTURNA', 'MIXTA'] },
    { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', requerido: true, opciones: ['ACTIVA', 'FINALIZADA'] },
    { nombre: 'instructorId', etiqueta: 'Instructor líder', tipo: 'select', requerido: true,
      opciones: instructores.map(i => ({ valor: i.id, etiqueta: nombreInstructor(i) })) },
    { nombre: 'competenciaIds', etiqueta: 'Competencias asociadas', tipo: 'multi',
      opciones: competencias.map(c => ({ valor: c.id, etiqueta: `${c.codigo} · ${c.nombre}` })),
      ayuda: 'En Windows, mantén presionada la tecla Ctrl para elegir varias.' }
  ];

  const guardar = async (form) => {
    const { editando } = formulario;
    try {
      if (editando) await fichaService.actualizar(editando.id, aPayload(form));
      else await fichaService.crear(aPayload(form));
      setFormulario(null);
      notificar('success', editando ? 'Registro actualizado correctamente.' : 'Registro guardado correctamente en la base de datos.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const eliminar = (item) => {
    setConfirmacion({
      mensaje: `¿Deseas eliminar "${item.numeroFicha}"? Esta acción no se puede deshacer.`,
      ejecutar: async () => {
        try {
          await fichaService.eliminar(item.id);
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

  // Detalle + consulta de los aprendices asociados a la ficha.
  const ver = async (item) => {
    setDetalle(item);
    setAprendicesFicha([]);
    setCargandoAprendices(true);
    try {
      const datos = await aprendizService.listarPorFicha(item.id);
      setAprendicesFicha(Array.isArray(datos) ? datos : []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargandoAprendices(false); }
  };

  const crear = () => setFormulario({ editando: null });
  const editar = (item) => setFormulario({ editando: item });

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de fichas" descripcion="Organiza grupos, programas, jornadas e instructores responsables.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={ver} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="ficha" editando={!!formulario.editando} campos={campos}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} notificar={notificar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && (
        <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}>
          <ListaRelacionada titulo="Aprendices asociados" cargando={cargandoAprendices} vacio="Esta ficha todavía no tiene aprendices."
            items={aprendicesFicha.map(a => ({ clave: a.id, titulo: nombreCompleto(a), detalle: `${a.tipoDocumento || 'CC'} ${a.numeroDocumento} · ${a.estado}` }))}/>
        </Detalle>
      )}
      {confirmacion && <ConfirmacionEliminar mensaje={confirmacion.mensaje} onConfirmar={confirmacion.ejecutar} onCancelar={() => setConfirmacion(null)}/>}
    </section>
  );
}
