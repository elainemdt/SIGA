// ─────────────────────────────────────────────────────────────
// Usuarios.jsx · Módulo de gestión de usuarios (/api/usuarios).
// Campos alineados con el modelo Usuario del backend:
// nombres, apellidos, email, tipoDocumento, numeroDocumento, telefono, estado.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { Detalle } from '../Components/Formulario';
import { usuarioService } from '../Services/usuarioService';

const VACIO = { nombres: '', apellidos: '', email: '', tipoDocumento: 'CC', numeroDocumento: '', telefono: '', estado: 'ACTIVO' };

const CAMPOS = [
  { nombre: 'nombres', etiqueta: 'Nombres', tipo: 'text', requerido: true },
  { nombre: 'apellidos', etiqueta: 'Apellidos', tipo: 'text', requerido: true },
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', requerido: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'tipoDocumento', etiqueta: 'Tipo de documento', tipo: 'select', requerido: true, opciones: ['CC', 'TI', 'CE', 'PASAPORTE'] },
  { nombre: 'numeroDocumento', etiqueta: 'Número de documento', tipo: 'text', requerido: true },
  { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', requerido: true, opciones: ['ACTIVO', 'INACTIVO'] }
];

const COLUMNAS = [
  { clave: 'nombres', etiqueta: 'Nombres' },
  { clave: 'apellidos', etiqueta: 'Apellidos' },
  { clave: 'email', etiqueta: 'Correo' },
  { clave: 'documento', etiqueta: 'Documento', render: u => `${u.tipoDocumento} ${u.numeroDocumento}` },
  { clave: 'telefono', etiqueta: 'Teléfono' },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' }
];

const aFormulario = (u) => ({
  nombres: u.nombres || '', apellidos: u.apellidos || '', email: u.email || '',
  tipoDocumento: u.tipoDocumento || 'CC', numeroDocumento: u.numeroDocumento || '',
  telefono: u.telefono || '', estado: u.estado || 'ACTIVO'
});

export default function Usuarios({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null); // null = cerrado | { editando: registro | null }
  const [detalle, setDetalle] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const datos = await usuarioService.listar();
      setRegistros(Array.isArray(datos) ? datos : []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargando(false); }
  }, [notificar]);

  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async (form) => {
    const { editando } = formulario;
    try {
      if (editando) await usuarioService.actualizar(editando.id, form);
      else await usuarioService.crear(form);
      setFormulario(null);
      notificar('success', editando ? 'Registro actualizado correctamente.' : 'Registro guardado correctamente en la base de datos.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const eliminar = async (item) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${`${item.nombres} ${item.apellidos}`.trim()}"? Esta acción no se puede deshacer.`)) return;
    try {
      await usuarioService.eliminar(item.id);
      notificar('success', 'Registro eliminado correctamente.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const crear = () => setFormulario({ editando: null });
  const editar = (item) => setFormulario({ editando: item });

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de usuarios" descripcion="Administra las personas registradas en el sistema.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={setDetalle} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="usuario" editando={!!formulario.editando} campos={CAMPOS}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
    </section>
  );
}
