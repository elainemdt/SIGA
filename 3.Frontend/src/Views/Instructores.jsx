// ─────────────────────────────────────────────────────────────
// Instructores.jsx · Módulo de gestión de instructores (/api/instructores).
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { Detalle } from '../Components/Formulario';
import { instructorService } from '../Services/instructorService';

const VACIO = { documento: '', nombres: '', apellidos: '', email: '', telefono: '', especialidad: '' };

const CAMPOS = [
  { nombre: 'documento', etiqueta: 'Número de documento', tipo: 'text', requerido: true },
  { nombre: 'nombres', etiqueta: 'Nombres', tipo: 'text', requerido: true },
  { nombre: 'apellidos', etiqueta: 'Apellidos', tipo: 'text', requerido: true },
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', requerido: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'especialidad', etiqueta: 'Especialidad', tipo: 'text' }
];

const COLUMNAS = [
  { clave: 'documento', etiqueta: 'Documento' },
  { clave: 'nombres', etiqueta: 'Nombres' },
  { clave: 'apellidos', etiqueta: 'Apellidos' },
  { clave: 'email', etiqueta: 'Correo' },
  { clave: 'especialidad', etiqueta: 'Especialidad' }
];

const aFormulario = (i) => ({
  documento: i.documento || '', nombres: i.nombres || '', apellidos: i.apellidos || '',
  email: i.email || '', telefono: i.telefono || '', especialidad: i.especialidad || ''
});

export default function Instructores({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);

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

  const eliminar = async (item) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${`${item.nombres} ${item.apellidos}`.trim()}"? Esta acción no se puede deshacer.`)) return;
    try {
      await instructorService.eliminar(item.id);
      notificar('success', 'Registro eliminado correctamente.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const crear = () => setFormulario({ editando: null });
  const editar = (item) => setFormulario({ editando: item });

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de instructores" descripcion="Administra los instructores responsables de la formación.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={setDetalle} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="instructor" editando={!!formulario.editando} campos={CAMPOS}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
    </section>
  );
}
