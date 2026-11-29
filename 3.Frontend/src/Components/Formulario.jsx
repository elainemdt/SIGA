// ─────────────────────────────────────────────────────────────
// Formulario.jsx · Todo lo que aparece "encima" de la pantalla:
//   • Formulario (default) → modal para crear / editar un registro.
//   • Detalle              → modal de solo lectura con todos los datos.
//   • Toast                → aviso temporal de éxito o error.
//
// El formulario se describe con un arreglo de campos:
//   { nombre, etiqueta, tipo, requerido, opciones, ayuda, deshabilitado,
//     ancho, min, max, step, minLength, placeholder }
//   tipo: text | email | tel | number | date | textarea | select | multi
//   opciones: ['A','B'] o [{ valor, etiqueta }]
//
// "campos" puede ser un arreglo o una función (form) => arreglo.
// Con función, un campo puede depender de otro (ej.: los aprendices
// disponibles dependen de la ficha elegida).
// "alCambiar(nombre, valor, form)" puede devolver cambios extra
// (ej.: al cambiar la ficha, limpiar el aprendiz elegido).
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { X, CircleCheck, LoaderCircle, Pencil, CircleAlert } from 'lucide-react';

const normalizar = (opcion) => (typeof opcion === 'object' ? opcion : { valor: opcion, etiqueta: opcion });

function Campo({ campo, valor, onCambio }) {
  const { nombre, etiqueta, tipo = 'text', requerido, ayuda, deshabilitado } = campo;
  const completo = tipo === 'textarea' || tipo === 'multi' || campo.ancho === 'completo';
  const opciones = (campo.opciones || []).map(normalizar);

  let control;
  if (tipo === 'select') {
    control = (
      <select id={nombre} required={requerido} disabled={deshabilitado} value={String(valor ?? '')} onChange={e => onCambio(nombre, e.target.value)}>
        <option value="">Selecciona una opción</option>
        {opciones.map(o => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
      </select>
    );
  } else if (tipo === 'multi') {
    control = (
      <select id={nombre} multiple disabled={deshabilitado} value={valor || []} onChange={e => onCambio(nombre, Array.from(e.target.selectedOptions).map(o => o.value))}>
        <option disabled value="">Mantén Ctrl para seleccionar varias opciones</option>
        {opciones.map(o => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
      </select>
    );
  } else if (tipo === 'textarea') {
    control = (
      <textarea id={nombre} required={requerido} rows="3" value={valor ?? ''} onChange={e => onCambio(nombre, e.target.value)} placeholder={campo.placeholder || `Escribe ${etiqueta.toLowerCase()}`}/>
    );
  } else {
    control = (
      <input id={nombre} type={tipo} required={requerido} disabled={deshabilitado}
        minLength={campo.minLength} min={campo.min} max={campo.max} step={campo.step ?? (tipo === 'number' ? 1 : undefined)}
        value={valor ?? ''} onChange={e => onCambio(nombre, e.target.value)}
        placeholder={campo.placeholder || `Ingresa ${etiqueta.toLowerCase()}`}/>
    );
  }

  return (
    <div className={`form-field ${completo ? 'field-full' : ''}`.trim()}>
      <label htmlFor={nombre}>{etiqueta}{requerido && <em> *</em>}</label>
      {control}
      {ayuda && <small>{ayuda}</small>}
    </div>
  );
}

export default function Formulario({ nombre, editando, campos, valoresIniciales, alCambiar, onGuardar, onCerrar }) {
  const [form, setForm] = useState(valoresIniciales);
  const [guardando, setGuardando] = useState(false);
  const lista = typeof campos === 'function' ? campos(form) : campos;

  const cambiar = (clave, valor) => {
    const extra = alCambiar ? alCambiar(clave, valor, form) : null;
    setForm(prev => ({ ...prev, [clave]: valor, ...extra }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    try { await onGuardar(form); } finally { setGuardando(false); }
  };

  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="eyebrow">{editando ? 'ACTUALIZAR INFORMACIÓN' : 'NUEVO REGISTRO'}</div>
            <h2>{editando ? 'Editar' : 'Registrar'} {nombre}</h2>
            <p>Completa los campos del formulario.</p>
          </div>
          <button className="icon-button" aria-label="Cerrar" onClick={onCerrar}><X size={19}/></button>
        </div>
        <form onSubmit={enviar}>
          <div className="form-grid">
            {lista.map(campo => <Campo key={campo.nombre} campo={campo} valor={form[campo.nombre]} onCambio={cambiar}/>)}
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCerrar}>Cancelar</button>
            <button className="primary-button" type="submit" disabled={guardando}>
              {guardando ? <><LoaderCircle className="spin" size={17}/> Guardando...</> : <><CircleCheck size={17}/> {editando ? 'Guardar cambios' : 'Registrar'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Convierte un valor del backend (texto, objeto o lista) en texto para mostrar.
// Etiquetas con tilde para los campos del backend (el resto se genera desde el nombre del campo).
const ETIQUETAS = {
  numeroFicha: 'Número de ficha', telefono: 'Teléfono', calificacion: 'Calificación', descripcion: 'Descripción',
  fechaInicio: 'Fecha de inicio', fechaFin: 'Fecha de finalización', fechaNacimiento: 'Fecha de nacimiento',
  tipoDocumento: 'Tipo de documento', numeroDocumento: 'Número de documento', instructorLider: 'Instructor responsable',
  id: 'Identificador', correo: 'Correo', duracionHoras: 'Duración (horas)'
};
const etiquetaDe = (clave) => ETIQUETAS[clave] || clave.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, s => s.toUpperCase());

function formatear(valor) {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (Array.isArray(valor)) return valor.map(v => v.nombre || v.numeroFicha).join(', ') || '—';
  if (typeof valor === 'object') return valor.nombre || valor.numeroFicha || `${valor.nombres || ''} ${valor.apellidos || ''}`.trim() || '—';
  return String(valor);
}

// children (opcional): información relacionada que se muestra debajo de los datos (ver ListaRelacionada).
export function Detalle({ registro, onCerrar, onEditar, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="modal detail-modal">
        <div className="modal-header">
          <div><div className="eyebrow">INFORMACIÓN DEL REGISTRO</div><h2>Detalle #{registro.id}</h2></div>
          <button className="icon-button" onClick={onCerrar}><X size={19}/></button>
        </div>
        <div className="detail-grid">
          {Object.entries(registro).map(([clave, valor]) => (
            <div className="detail-item" key={clave}>
              <span>{etiquetaDe(clave)}</span>
              <b>{formatear(valor)}</b>
            </div>
          ))}
        </div>
        {children}
        <div className="modal-actions">
          <button className="secondary-button" onClick={onCerrar}>Cerrar</button>
          <button className="primary-button" onClick={() => { onCerrar(); onEditar(registro); }}><Pencil size={16}/> Editar</button>
        </div>
      </div>
    </div>
  );
}

// Lista de registros relacionados dentro del Detalle (ej.: aprendices de una ficha).
// items: [{ clave, titulo, detalle }]   cargando: true mientras se consulta el backend.
export function ListaRelacionada({ titulo, items, cargando, vacio = 'Sin registros relacionados.' }) {
  return (
    <div className="related-block">
      <h3>{titulo}{!cargando && <em>{items.length}</em>}</h3>
      {cargando ? <p className="related-empty"><LoaderCircle className="spin" size={16}/> Consultando...</p>
        : items.length === 0 ? <p className="related-empty">{vacio}</p>
        : <ul>{items.map(i => <li key={i.clave}><b>{i.titulo}</b>{i.detalle && <small>{i.detalle}</small>}</li>)}</ul>}
    </div>
  );
}

export function Toast({ aviso, onCerrar }) {
  if (!aviso) return null;
  return (
    <div className={`toast toast-${aviso.tipo}`}>
      <span>{aviso.tipo === 'success' ? <CircleCheck size={19}/> : <CircleAlert size={19}/>}</span>
      {aviso.mensaje}
      <button onClick={onCerrar}><X size={16}/></button>
    </div>
  );
}
