// ─────────────────────────────────────────────────────────────
// Instructores.jsx · Módulo de gestión de instructores (/api/instructores).
// Datos: id, documento, nombres, apellidos, correo, teléfono, especialidad y estado.
// Al ver el detalle de un instructor también se consultan sus fichas asignadas.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { ConfirmacionEliminar, Detalle, ListaRelacionada } from '../Components/Formulario';
import { instructorService } from '../Services/instructorService';
import { fichaService } from '../Services/fichaService';

const VACIO = { numeroDocumento: '', nombres: '', apellidos: '', correo: '', telefono: '', especialidad: '', estado: 'ACTIVO' };

const CAMPOS = [
  { nombre: 'numeroDocumento', etiqueta: 'Número de documento', tipo: 'text', requerido: true },
  { nombre: 'nombres', etiqueta: 'Nombres', tipo: 'text', requerido: true },
  { nombre: 'apellidos', etiqueta: 'Apellidos', tipo: 'text', requerido: true },
  { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email', requerido: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', requerido: true },
  { nombre: 'especialidad', etiqueta: 'Especialidad', tipo: 'text', requerido: true },
  { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', requerido: true, opciones: ['ACTIVO', 'INACTIVO'] }
];

const COLUMNAS = [
  { clave: 'id', etiqueta: 'ID' },
  { clave: 'numeroDocumento', etiqueta: 'Documento', render: i => i.numeroDocumento },
  { clave: 'nombres', etiqueta: 'Nombres' },
  { clave: 'apellidos', etiqueta: 'Apellidos' },
  { clave: 'correo', etiqueta: 'Correo' },
  { clave: 'telefono', etiqueta: 'Teléfono' },
  { clave: 'fechaNacimiento', etiqueta: 'Nacimiento' },
  { clave: 'especialidad', etiqueta: 'Especialidad' },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' }
];

const aFormulario = (i) => ({
  numeroDocumento: i.numeroDocumento || '', nombres: i.nombres || '', apellidos: i.apellidos || '',
  correo: i.correo || '', telefono: i.telefono || '', especialidad: i.especialidad || '', estado: i.estado || 'ACTIVO'
});

export default function Instructores({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [fichasAsignadas, setFichasAsignadas] = useState([]);
  const [cargandoFichas, setCargandoFichas] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const datos = await instructorService.listar();
      setRegistros(Array.isArray(datos) ? datos : []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargando(false); }
  }, [notificar]);

  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async (form) => {
    const { editando } = formulario;
    try {
      if (editando) await instructorService.actualizar(editando.id, form);
      else await instructorService.crear(form);
      setFormulario(null);
      notificar('success', editando ? 'Registro actualizado correctamente.' : 'Registro guardado correctamente en la base de datos.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const eliminar = (item) => {
    setConfirmacion({
      mensaje: `¿Deseas eliminar "${`${item.nombres} ${item.apellidos}`.trim()}"? Esta acción no se puede deshacer.`,
      ejecutar: async () => {
        try {
          await instructorService.eliminar(item.id);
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

  // Detalle + consulta de las fichas donde este instructor es el líder.
  const ver = async (item) => {
    setDetalle(item);
    setFichasAsignadas([]);
    setCargandoFichas(true);
    try {
      const fichas = await fichaService.listar();
      setFichasAsignadas((Array.isArray(fichas) ? fichas : []).filter(f => f.instructorLider?.id === item.id));
    } catch (error) { notificar('error', error.message); }
    finally { setCargandoFichas(false); }
  };

  const crear = () => setFormulario({ editando: null });
  const editar = (item) => setFormulario({ editando: item });

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de instructores" descripcion="Administra los instructores responsables de la formación.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={ver} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="instructor" editando={!!formulario.editando} campos={CAMPOS}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} notificar={notificar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && (
        <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}>
          <ListaRelacionada titulo="Fichas asignadas" cargando={cargandoFichas} vacio="Este instructor no tiene fichas asignadas."
            items={fichasAsignadas.map(f => ({ clave: f.id, titulo: `Ficha ${f.numeroFicha}`, detalle: `${f.programa} · ${f.jornada}` }))}/>
        </Detalle>
      )}
      {confirmacion && <ConfirmacionEliminar mensaje={confirmacion.mensaje} onConfirmar={confirmacion.ejecutar} onCancelar={() => setConfirmacion(null)}/>}
    </section>
  );
}
