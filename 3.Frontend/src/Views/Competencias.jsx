// ─────────────────────────────────────────────────────────────
// Competencias.jsx · Módulo de gestión de competencias (/api/competencias).
// Datos: id, código, nombre, descripción, duración en horas y estado.
// Al ver el detalle también se consultan las fichas relacionadas.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { ConfirmacionEliminar, Detalle, ListaRelacionada } from '../Components/Formulario';
import { competenciaService } from '../Services/competenciaService';
import { fichaService } from '../Services/fichaService';

const VACIO = { codigo: '', nombre: '', descripcion: '', duracionHoras: '', estado: 'ACTIVA' };

const CAMPOS = [
  { nombre: 'codigo', etiqueta: 'Código', tipo: 'text', requerido: true, inputMode: 'numeric', maxLength: 30 },
  { nombre: 'nombre', etiqueta: 'Nombre de la competencia', tipo: 'text', requerido: true },
  { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', requerido: true },
  { nombre: 'duracionHoras', etiqueta: 'Duración en horas', tipo: 'number', requerido: true, min: 1, step: 1 },
  { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', requerido: true, opciones: ['ACTIVA', 'INACTIVA'] }
];

const COLUMNAS = [
  { clave: 'id', etiqueta: 'ID' },
  { clave: 'codigo', etiqueta: 'Código' },
  { clave: 'nombre', etiqueta: 'Competencia' },
  { clave: 'descripcion', etiqueta: 'Descripción' },
  { clave: 'duracionHoras', etiqueta: 'Horas' },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' }
];

const aFormulario = (c) => ({ codigo: c.codigo || '', nombre: c.nombre || '', descripcion: c.descripcion || '', duracionHoras: c.duracionHoras ?? '', estado: c.estado || 'ACTIVA' });

// El backend espera "duracionHoras" como número.
const aPayload = (form) => ({ ...form, duracionHoras: Number(form.duracionHoras) });

export default function Competencias({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [fichasRelacionadas, setFichasRelacionadas] = useState([]);
  const [cargandoFichas, setCargandoFichas] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const datos = await competenciaService.listar();
      setRegistros(Array.isArray(datos) ? datos : []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargando(false); }
  }, [notificar]);

  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async (form) => {
    const { editando } = formulario;
    try {
      if (editando) await competenciaService.actualizar(editando.id, aPayload(form));
      else await competenciaService.crear(aPayload(form));
      setFormulario(null);
      notificar('success', editando ? 'Registro actualizado correctamente.' : 'Registro guardado correctamente en la base de datos.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const eliminar = (item) => {
    setConfirmacion({
      mensaje: `¿Deseas eliminar "${item.nombre}"? Esta acción no se puede deshacer.`,
      ejecutar: async () => {
        try {
          await competenciaService.eliminar(item.id);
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

  // Detalle + consulta de las fichas que tienen asociada esta competencia.
  const ver = async (item) => {
    setDetalle(item);
    setFichasRelacionadas([]);
    setCargandoFichas(true);
    try {
      const fichas = await fichaService.listar();
      setFichasRelacionadas((Array.isArray(fichas) ? fichas : []).filter(f => (f.competencias || []).some(c => c.id === item.id)));
    } catch (error) { notificar('error', error.message); }
    finally { setCargandoFichas(false); }
  };

  const crear = () => setFormulario({ editando: null });
  const editar = (item) => setFormulario({ editando: item });

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de competencias" descripcion="Administra las competencias de los programas de formación.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={ver} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="competencia" editando={!!formulario.editando} campos={CAMPOS}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} notificar={notificar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && (
        <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}>
          <ListaRelacionada titulo="Fichas relacionadas" cargando={cargandoFichas} vacio="Ninguna ficha tiene esta competencia asociada."
            items={fichasRelacionadas.map(f => ({ clave: f.id, titulo: `Ficha ${f.numeroFicha}`, detalle: `${f.programa} · ${f.jornada}` }))}/>
        </Detalle>
      )}
      {confirmacion && <ConfirmacionEliminar mensaje={confirmacion.mensaje} onConfirmar={confirmacion.ejecutar} onCancelar={() => setConfirmacion(null)}/>}
    </section>
  );
}
