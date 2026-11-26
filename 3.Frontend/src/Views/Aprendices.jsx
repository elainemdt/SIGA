// ─────────────────────────────────────────────────────────────
// Aprendices.jsx · Módulo de gestión de aprendices (/api/aprendices).
// Cada aprendiz pertenece a UNA ficha, por eso también se consulta /api/fichas
// para llenar la lista desplegable "Ficha asociada".
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { Detalle } from '../Components/Formulario';
import { aprendizService } from '../Services/aprendizService';
import { fichaService } from '../Services/fichaService';

const VACIO = { documento: '', nombres: '', apellidos: '', email: '', telefono: '', estado: 'ACTIVO', fichaId: '' };

const COLUMNAS = [
  { clave: 'documento', etiqueta: 'Documento' },
  { clave: 'nombres', etiqueta: 'Nombres' },
  { clave: 'apellidos', etiqueta: 'Apellidos' },
  { clave: 'email', etiqueta: 'Correo' },
  { clave: 'ficha', etiqueta: 'Ficha', render: a => a.ficha && `${a.ficha.numero} · ${a.ficha.programa}` },
  { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' }
];

const aFormulario = (a) => ({
  documento: a.documento || '', nombres: a.nombres || '', apellidos: a.apellidos || '',
  email: a.email || '', telefono: a.telefono || '', estado: a.estado || 'ACTIVO', fichaId: a.ficha?.id || ''
});

// El backend espera "fichaId" como número.
const aPayload = (form) => ({ ...form, fichaId: Number(form.fichaId) });

export default function Aprendices({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [fichas, setFichas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);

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
    { nombre: 'documento', etiqueta: 'Número de documento', tipo: 'text', requerido: true },
    { nombre: 'nombres', etiqueta: 'Nombres', tipo: 'text', requerido: true },
    { nombre: 'apellidos', etiqueta: 'Apellidos', tipo: 'text', requerido: true },
    { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', requerido: true },
    { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
    { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', requerido: true, opciones: ['ACTIVO', 'RETIRADO', 'EGRESADO'] },
    { nombre: 'fichaId', etiqueta: 'Ficha asociada', tipo: 'select', requerido: true,
      opciones: fichas.map(f => ({ valor: f.id, etiqueta: `${f.numero} · ${f.programa}` })) }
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

  const eliminar = async (item) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${`${item.nombres} ${item.apellidos}`.trim()}"? Esta acción no se puede deshacer.`)) return;
    try {
      await aprendizService.eliminar(item.id);
      notificar('success', 'Registro eliminado correctamente.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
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
          onGuardar={guardar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
    </section>
  );
}
