// ─────────────────────────────────────────────────────────────
// Competencias.jsx · Módulo de gestión de competencias (/api/competencias).
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '../Components/Header';
import Tabla from '../Components/Tabla';
import Formulario, { Detalle } from '../Components/Formulario';
import { competenciaService } from '../Services/competenciaService';

const VACIO = { codigo: '', nombre: '', descripcion: '', horas: '' };

const CAMPOS = [
  { nombre: 'codigo', etiqueta: 'Código', tipo: 'text', requerido: true },
  { nombre: 'nombre', etiqueta: 'Nombre de la competencia', tipo: 'text', requerido: true },
  { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea' },
  { nombre: 'horas', etiqueta: 'Duración en horas', tipo: 'number', requerido: true, min: 1, step: 1 }
];

const COLUMNAS = [
  { clave: 'codigo', etiqueta: 'Código' },
  { clave: 'nombre', etiqueta: 'Competencia' },
  { clave: 'descripcion', etiqueta: 'Descripción' },
  { clave: 'horas', etiqueta: 'Horas' }
];

const aFormulario = (c) => ({ codigo: c.codigo || '', nombre: c.nombre || '', descripcion: c.descripcion || '', horas: c.horas ?? '' });

// El backend espera "horas" como número.
const aPayload = (form) => ({ ...form, horas: Number(form.horas) });

export default function Competencias({ notificar }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [detalle, setDetalle] = useState(null);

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

  const eliminar = async (item) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${item.nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      await competenciaService.eliminar(item.id);
      notificar('success', 'Registro eliminado correctamente.');
      await cargar();
    } catch (error) { notificar('error', error.message); }
  };

  const crear = () => setFormulario({ editando: null });
  const editar = (item) => setFormulario({ editando: item });

  return (
    <section>
      <Header etiqueta="ADMINISTRACIÓN" titulo="Gestión de competencias" descripcion="Administra las competencias de los programas de formación.">
        <button className="primary-button" onClick={crear}><Plus size={18}/> Nuevo registro</button>
      </Header>
      <Tabla columnas={COLUMNAS} datos={registros} cargando={cargando}
        onRefrescar={cargar} onCrear={crear} onVer={setDetalle} onEditar={editar} onEliminar={eliminar}/>
      {formulario && (
        <Formulario nombre="competencia" editando={!!formulario.editando} campos={CAMPOS}
          valoresIniciales={formulario.editando ? aFormulario(formulario.editando) : VACIO}
          onGuardar={guardar} onCerrar={() => setFormulario(null)}/>
      )}
      {detalle && <Detalle registro={detalle} onCerrar={() => setDetalle(null)} onEditar={editar}/>}
    </section>
  );
}
