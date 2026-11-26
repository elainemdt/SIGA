// ─────────────────────────────────────────────────────────────
// Fichas.jsx · Módulo de gestión de fichas (/api/fichas).
// Una ficha tiene un instructor líder y varias competencias asociadas
// (por eso se consultan también /api/instructores y /api/competencias).
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { Detalle } from '../Components/Formulario';
import { fichaService } from '../Services/fichaService';
import { instructorService } from '../Services/instructorService';
import { competenciaService } from '../Services/competenciaService';

const VACIO = { numero: '', programa: '', jornada: 'DIURNA', estado: 'ACTIVA', instructorId: '', competenciaIds: [] };

const nombreInstructor = (i) => (i ? `${i.nombres || ''} ${i.apellidos || ''}`.trim() : '');

const COLUMNAS = [
  { clave: 'numero', etiqueta: 'Número' },
  { clave: 'programa', etiqueta: 'Programa' },
  { clave: 'jornada', etiqueta: 'Jornada' },
  { clave: 'instructorLider', etiqueta: 'Instructor líder', render: f => nombreInstructor(f.instructorLider) },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' },
  { clave: 'competencias', etiqueta: 'Competencias', render: f => (f.competencias || []).map(c => c.nombre).join(', ') }
];

const aFormulario = (f) => ({
  numero: f.numero || '', programa: f.programa || '', jornada: f.jornada || 'DIURNA', estado: f.estado || 'ACTIVA',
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

  const campos = [
    { nombre: 'numero', etiqueta: 'Número de ficha', tipo: 'text', requerido: true },
    { nombre: 'programa', etiqueta: 'Programa de formación', tipo: 'text', requerido: true },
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

  const eliminar = async (item) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${item.numero}"? Esta acción no se puede deshacer.`)) return;
    try {
      await fichaService.eliminar(item.id);
      notificar('success', 'Registro eliminado correctamente.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const crear = () => setFormulario({ editando: null });
  const editar = (item) => setFormulario({ editando: item });

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de fichas" descripcion="Organiza grupos, programas, jornadas e instructores responsables.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={setDetalle} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="ficha" editando={!!formulario.editando} campos={campos}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
    </section>
  );
}
