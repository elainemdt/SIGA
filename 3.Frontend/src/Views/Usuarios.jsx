// ─────────────────────────────────────────────────────────────
// Usuarios.jsx · Módulo de gestión de usuarios (/api/usuarios).
// Campos alineados con el modelo Usuario del backend:
// id, nombres, apellidos, correo, tipoDocumento, numeroDocumento, telefono, estado.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { ConfirmacionEliminar, Detalle } from '../Components/Formulario';
import { usuarioService } from '../Services/usuarioService';
import { TIPOS_DOCUMENTO } from '../Utils/catalogos';

const VACIO = { nombres: '', apellidos: '', correo: '', tipoDocumento: 'CC', numeroDocumento: '', telefono: '', estado: 'ACTIVO' };

const CAMPOS = [
  { nombre: 'nombres', etiqueta: 'Nombres', tipo: 'text', requerido: true },
  { nombre: 'apellidos', etiqueta: 'Apellidos', tipo: 'text', requerido: true },
  { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email', requerido: true },
  { nombre: 'tipoDocumento', etiqueta: 'Tipo de documento', tipo: 'select', requerido: true, opciones: TIPOS_DOCUMENTO },
  { nombre: 'numeroDocumento', etiqueta: 'Número de documento', tipo: 'text', requerido: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', requerido: true },
  { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', requerido: true, opciones: ['ACTIVO', 'INACTIVO'] }
];

const COLUMNAS = [
  { clave: 'id', etiqueta: 'ID' },
  { clave: 'nombres', etiqueta: 'Nombres' },
  { clave: 'apellidos', etiqueta: 'Apellidos' },
  { clave: 'correo', etiqueta: 'Correo' },
  { clave: 'documento', etiqueta: 'Documento', render: u => `${u.tipoDocumento} ${u.numeroDocumento}` },
  { clave: 'telefono', etiqueta: 'Teléfono' },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' }
];

const aFormulario = (u) => ({
  nombres: u.nombres || '', apellidos: u.apellidos || '', correo: u.correo || '',
  tipoDocumento: u.tipoDocumento || 'CC', numeroDocumento: u.numeroDocumento || '',
  telefono: u.telefono || '', estado: u.estado || 'ACTIVO'
});

export default function Usuarios({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null); // null = cerrado | { editando: registro | null }
  const [detalle, setDetalle] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);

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

  const eliminar = (item) => {
    setConfirmacion({
      mensaje: `¿Deseas eliminar "${`${item.nombres} ${item.apellidos}`.trim()}"? Esta acción no se puede deshacer.`,
      ejecutar: async () => {
        try {
          await usuarioService.eliminar(item.id);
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
          onGuardar={guardar} notificar={notificar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
      {confirmacion && <ConfirmacionEliminar mensaje={confirmacion.mensaje} onConfirmar={confirmacion.ejecutar} onCancelar={() => setConfirmacion(null)}/>}
    </section>
  );
}
