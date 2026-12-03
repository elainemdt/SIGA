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
// Cada campo se valida por separado (ver Utils/validaciones.js): el error aparece
// debajo del campo al salir de él y se vuelve a revisar al escribir.
//
// "campos" puede ser un arreglo o una función (form) => arreglo.
// Con función, un campo puede depender de otro (ej.: los aprendices
// disponibles dependen de la ficha elegida).
// "alCambiar(nombre, valor, form)" puede devolver cambios extra
// (ej.: al cambiar la ficha, limpiar el aprendiz elegido).
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { REGLAS, validarCampo, filtrarValor } from '../Utils/validaciones';
import { X, CircleCheck, LoaderCircle, Pencil, CircleAlert } from 'lucide-react';

const hoyFecha = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

const normalizar = (opcion) => (typeof opcion === 'object' ? opcion : { valor: opcion, etiqueta: opcion });

function Campo({ campo, valor, error, onCambio, onSalir }) {
  const { nombre, etiqueta, tipo = 'text', requerido, ayuda, deshabilitado } = campo;
  const completo = tipo === 'textarea' || tipo === 'multi' || campo.ancho === 'completo';
  const opciones = (campo.opciones || []).map(normalizar);
  const extra = REGLAS[nombre]?.input || {};
  const props = { 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? `${nombre}-error` : undefined, onBlur: () => onSalir(nombre) };

  let control;
  if (tipo === 'select') {
    control = (
      <select id={nombre} {...props} disabled={deshabilitado} value={String(valor ?? '')} onChange={e => onCambio(nombre, e.target.value)}>
        <option value="">Selecciona una opción</option>
        {opciones.map(o => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
      </select>
    );
  } else if (tipo === 'multi') {
    control = (
      <select id={nombre} {...props} multiple disabled={deshabilitado} value={valor || []} onChange={e => onCambio(nombre, Array.from(e.target.selectedOptions).map(o => o.value))}>
        <option disabled value="">Mantén Ctrl para seleccionar varias opciones</option>
        {opciones.map(o => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
      </select>
    );
  } else if (tipo === 'textarea') {
    control = (
      <textarea id={nombre} {...props} maxLength={extra.maxLength} rows="3" value={valor ?? ''} onChange={e => onCambio(nombre, e.target.value)} placeholder={campo.placeholder || `Escribe ${etiqueta.toLowerCase()}`}/>
    );
  } else {
    control = (
      <input id={nombre} {...props} type={extra.tipo || tipo} disabled={deshabilitado}
        maxLength={extra.maxLength ?? campo.maxLength} inputMode={extra.inputMode ?? campo.inputMode} min={campo.min ?? (tipo === 'date' ? '1900-01-01' : undefined)} max={campo.max ?? (tipo === 'date' ? (['fechaInicio','fechaFin'].includes(nombre) ? '2100-12-31' : hoyFecha()) : undefined)} step={campo.step ?? (tipo === 'number' ? 1 : undefined)}
        value={valor ?? ''} onChange={e => onCambio(nombre, e.target.value)}
        placeholder={campo.placeholder || `Ingresa ${etiqueta.toLowerCase()}`}/>
    );
  }

  return (
    <div className={`form-field ${completo ? 'field-full' : ''}`.trim()}>
      <label htmlFor={nombre}>{etiqueta}{requerido && <em> *</em>}</label>
      {control}
      {error ? <small id={`${nombre}-error`} className="field-error" role="alert">{error}</small> : ayuda && <small>{ayuda}</small>}
    </div>
  );
}

export default function Formulario({ nombre, editando, campos, valoresIniciales, alCambiar, onGuardar, onCerrar, notificar }) {
  const [form, setForm] = useState(valoresIniciales);
  const [guardando, setGuardando] = useState(false);
  const [tocados, setTocados] = useState({});
  const [intento, setIntento] = useState(false);
  const lista = typeof campos === 'function' ? campos(form) : campos;

  // Errores por campo, calculados siempre con los valores actuales.
  const errores = {};
  for (const campo of lista) {
    if (campo.tipo === 'multi' || campo.deshabilitado) continue;
    const mensaje = validarCampo(campo, form, nombre);
    if (mensaje) errores[campo.nombre] = mensaje;
  }
  const visible = (clave) => (intento || tocados[clave]) && errores[clave];

  const cambiar = (clave, valor) => {
    const limpio = typeof valor === 'string' ? filtrarValor(clave, valor, form, nombre) : valor;
    const extra = alCambiar ? alCambiar(clave, limpio, form) : null;
    setForm(prev => {
      const siguiente = { ...prev, [clave]: limpio, ...extra };
      // Si cambia el tipo de documento, se limpia el número según el nuevo tipo.
      if (clave === 'tipoDocumento' && prev.numeroDocumento) siguiente.numeroDocumento = filtrarValor('numeroDocumento', prev.numeroDocumento, siguiente, nombre);
      return siguiente;
    });
  };

  const salir = (clave) => setTocados(prev => (prev[clave] ? prev : { ...prev, [clave]: true }));

  const enviar = async (evento) => {
    evento.preventDefault();
    setIntento(true);
    const primero = Object.keys(errores)[0];
    if (primero) {
      notificar?.('error', 'Revisa los campos marcados en rojo antes de guardar.');
      document.getElementById(primero)?.focus();
      return;
    }
    setGuardando(true);
    try {
      const limpio = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
      await onGuardar(limpio);
    } catch (error) { notificar?.('error', error.message || 'No fue posible guardar la información.'); } finally { setGuardando(false); }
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
        <form onSubmit={enviar} noValidate>
          <div className="form-grid">
            {lista.map(campo => <Campo key={campo.nombre} campo={campo} valor={form[campo.nombre]} error={visible(campo.nombre)} onCambio={cambiar} onSalir={salir}/>)}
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
    <div className={`toast toast-${aviso.tipo}`} role="status" aria-live="polite">
      <span className="toast-icon" aria-hidden="true">
        {aviso.tipo === 'success' ? <CircleCheck size={19}/> : <CircleAlert size={19}/>}
      </span>
      <p className="toast-message">{aviso.mensaje}</p>
      <button type="button" className="toast-close" aria-label="Cerrar aviso" onClick={onCerrar}><X size={16}/></button>
    </div>
  );
}


// Confirmación de eliminación con diseño propio, coherente con los avisos Toast.
export function ConfirmacionEliminar({ mensaje, onConfirmar, onCancelar }) {
  const [eliminando, setEliminando] = useState(false);
  const confirmar = async () => {
    if (eliminando) return;
    setEliminando(true);
    try { await onConfirmar(); } finally { setEliminando(false); }
  };
  return (
    <div className="confirm-backdrop" onMouseDown={e => { if (e.target === e.currentTarget && !eliminando) onCancelar(); }}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
        <div className="confirm-icon"><CircleAlert size={21}/></div>
        <div className="confirm-content">
          <h2 id="confirm-title">Confirmar eliminación</h2>
          <p id="confirm-message">{mensaje}</p>
          <div className="confirm-actions">
            <button type="button" className="secondary-button" onClick={onCancelar} disabled={eliminando}>Cancelar</button>
            <button type="button" className="danger-button" onClick={confirmar} disabled={eliminando}>{eliminando ? 'Eliminando...' : 'Sí, eliminar'}</button>
          </div>
        </div>
        <button type="button" className="confirm-close" aria-label="Cerrar" onClick={onCancelar} disabled={eliminando}><X size={17}/></button>
      </section>
    </div>
  );
}
