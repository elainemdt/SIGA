// ─────────────────────────────────────────────────────────────
// Aprendices.jsx · Módulo de gestión de aprendices (/api/aprendices).
// Datos: id, tipo y número de documento, nombres, apellidos, correo, teléfono,
// fecha de nacimiento, estado y ficha asociada.
// Cada aprendiz pertenece a UNA ficha, por eso también se consulta /api/fichas
// para llenar la lista desplegable "Ficha asociada".
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { ConfirmacionEliminar, Detalle } from '../Components/Formulario';
import { aprendizService } from '../Services/aprendizService';
import { fichaService } from '../Services/fichaService';
import { TIPOS_DOCUMENTO, hoy } from '../Utils/catalogos';

const VACIO = { tipoDocumento: 'CC', numeroDocumento: '', nombres: '', apellidos: '', correo: '', telefono: '', fechaNacimiento: '', estado: 'ACTIVO', fichaId: '' };

const COLUMNAS = [
  { clave: 'id', etiqueta: 'ID' },
  { clave: 'numeroDocumento', etiqueta: 'Documento', render: a => a.numeroDocumento && `${a.tipoDocumento || 'CC'} ${a.numeroDocumento}` },
  { clave: 'nombres', etiqueta: 'Nombres' },
  { clave: 'apellidos', etiqueta: 'Apellidos' },
  { clave: 'correo', etiqueta: 'Correo' },
  { clave: 'telefono', etiqueta: 'Teléfono' },
  { clave: 'fechaNacimiento', etiqueta: 'Nacimiento' },
  { clave: 'ficha', etiqueta: 'Ficha', render: a => a.ficha && `${a.ficha.numeroFicha} · ${a.ficha.programa}` },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' }
];

const aFormulario = (a) => ({
  tipoDocumento: a.tipoDocumento || 'CC', numeroDocumento: a.numeroDocumento || '', nombres: a.nombres || '', apellidos: a.apellidos || '',
  correo: a.correo || '', telefono: a.telefono || '', fechaNacimiento: a.fechaNacimiento || '', estado: a.estado || 'ACTIVO', fichaId: a.ficha?.id || ''
});

// El backend espera "fichaId" como número.
const aPayload = (form) => ({ ...form, fichaId: Number(form.fichaId) });

export default function Aprendices({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [fichas, setFichas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [aprendices, listaFichas] = await Promise.all([aprendizService.listar(), fichaService.listar()]);
      setRegistros(Array.isArray(aprendices) ? aprendices : []);
      setFichas(Array.isArray(listaFichas) ? listaFichas : []);
    } catch (error) { notificar('error', error.message); }
    finally { setCargando(false); }
  }, [notificar]);

  useEffect(() => { cargar(); }, [cargar]);

  const campos = [
    { nombre: 'tipoDocumento', etiqueta: 'Tipo de documento', tipo: 'select', requerido: true, opciones: TIPOS_DOCUMENTO },
    { nombre: 'numeroDocumento', etiqueta: 'Número de documento', tipo: 'text', requerido: true },
    { nombre: 'nombres', etiqueta: 'Nombres', tipo: 'text', requerido: true },
    { nombre: 'apellidos', etiqueta: 'Apellidos', tipo: 'text', requerido: true },
    { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email', requerido: true },
    { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', requerido: true },
    { nombre: 'fechaNacimiento', etiqueta: 'Fecha de nacimiento', tipo: 'date', requerido: true, max: hoy() },
    { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', requerido: true, opciones: ['ACTIVO', 'RETIRADO', 'EGRESADO'] },
    { nombre: 'fichaId', etiqueta: 'Ficha asociada', tipo: 'select', requerido: true,
      opciones: fichas.map(f => ({ valor: f.id, etiqueta: `${f.numeroFicha} · ${f.programa}` })) }
  ];

  const guardar = async (form) => {
    const { editando } = formulario;
    try {
      if (editando) await aprendizService.actualizar(editando.id, aPayload(form));
      else await aprendizService.crear(aPayload(form));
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
          await aprendizService.eliminar(item.id);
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
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de aprendices" descripcion="Registra y consulta aprendices vinculados al proceso de formación.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={setDetalle} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="aprendiz" editando={!!formulario.editando} campos={campos}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} notificar={notificar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
      {confirmacion && <ConfirmacionEliminar mensaje={confirmacion.mensaje} onConfirmar={confirmacion.ejecutar} onCancelar={() => setConfirmacion(null)}/>}
    </section>
  );
}
