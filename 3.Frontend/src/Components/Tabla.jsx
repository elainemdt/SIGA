// ─────────────────────────────────────────────────────────────
// Tabla.jsx · Tabla genérica con buscador, acciones por fila,
// estado "cargando" y estado "sin registros".
//
// columnas: [{ clave, etiqueta, tipo?, render? }]
//   • render(item) → permite mostrar datos anidados (ficha, instructor...)
//   • tipo 'estado' → píldora con un color distinto por cada estado (ver COLOR_ESTADO)
//   • tipo 'nota' → nota en azul      • tipo 'resultado' → Aprobada (verde) / No aprobada (rojo)
// filtros (opcional): elementos extra (listas desplegables) que se muestran junto al buscador.
// El buscador filtra por TODO el contenido de cada registro (incluido lo anidado).
// ─────────────────────────────────────────────────────────────
import { useMemo, useState } from 'react';
import { Search, RefreshCw, Plus, Eye, Pencil, Trash2, LoaderCircle, Funnel } from 'lucide-react';

// Junta en un solo texto todos los valores de un registro (para buscar).
function textoDe(valor) {
  if (valor === null || valor === undefined) return '';
  if (Array.isArray(valor)) return valor.map(textoDe).join(' ');
  if (typeof valor === 'object') return Object.values(valor).map(textoDe).join(' ');
  return String(valor);
}

// Un color distinto para cada estado. Si aparece un estado nuevo, agrégalo aquí
// (el color 'status-*' se define en styles/Tablas.css).
const COLOR_ESTADO = {
  activo: 'status-green',
  activa: 'status-green',
  inactivo: 'status-gray',
  inactiva: 'status-gray',
  retirado: 'status-red',
  egresado: 'status-blue',
  finalizada: 'status-violet',
  aprobada: 'status-green',
  'no aprobada': 'status-red'
};
export const claseEstado = (valor) => COLOR_ESTADO[String(valor).toLowerCase()] || 'status-amber';
const vacio = (valor) => valor === null || valor === undefined || valor === '';

function Celda({ columna, item }) {
  const valor = columna.render ? columna.render(item) : item[columna.clave];
  if (vacio(valor)) return '—';
  if (columna.tipo === 'estado' || columna.tipo === 'resultado') {
    return <span className={`status-pill ${claseEstado(valor)}`}>{String(valor)}</span>;
  }
  if (columna.tipo === 'nota') return <span className="grade-value">{Number(valor).toFixed(1)}</span>;
  return <span>{valor}</span>;
}

export default function Tabla({ columnas, datos, cargando, filtros, onRefrescar, onCrear, onVer, onEditar, onEliminar }) {
  const [busqueda, setBusqueda] = useState('');

  const filtrados = useMemo(() => {
    const consulta = busqueda.trim().toLowerCase();
    return consulta ? datos.filter(item => textoDe(item).toLowerCase().includes(consulta)) : datos;
  }, [datos, busqueda]);

  return (
    <div className="content-card">
      <div className="table-toolbar">
        <div>
          <h2>Registros</h2>
          <span>{filtrados.length} {filtrados.length === 1 ? 'registro encontrado' : 'registros encontrados'}</span>
        </div>
        <div className="toolbar-actions">
          {filtros}
          <div className="search-box"><Search size={17}/><input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar registro..."/></div>
          <button className="icon-button" title="Actualizar" aria-label="Actualizar" onClick={onRefrescar}><RefreshCw size={17}/></button>
        </div>
      </div>

      {cargando ? (
        <div className="loading-state"><LoaderCircle className="spin" size={25}/> Cargando información...</div>
      ) : filtrados.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Funnel size={24}/></div>
          <h3>{busqueda ? 'No se encontraron resultados' : 'Todavía no hay registros'}</h3>
          <p>{busqueda ? 'Prueba con otro término de búsqueda.' : 'Cuando registres información, aparecerá en esta tabla.'}</p>
          {!busqueda && onCrear && <button className="secondary-button" onClick={onCrear}><Plus size={16}/> Crear primer registro</button>}
        </div>
      ) : (
        <div className="table-wrap table-stack">
          <table>
            <thead>
              <tr>
                {columnas.map(c => <th key={c.clave}>{c.etiqueta}</th>)}
                <th className="actions-head">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map(item => (
                <tr key={item.id}>
                  {columnas.map(c => <td key={c.clave} data-label={c.etiqueta}><Celda columna={c} item={item}/></td>)}
                  <td data-label="Acciones" className="actions-cell">
                    <div className="row-actions">
                      <button title="Ver detalles" aria-label="Ver detalles" onClick={() => onVer(item)}><Eye size={16}/></button>
                      <button title="Editar" aria-label="Editar" onClick={() => onEditar(item)}><Pencil size={16}/></button>
                      <button className="delete-action" title="Eliminar" aria-label="Eliminar" onClick={() => onEliminar(item)}><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="table-footer">
        <span>Los datos se consultan directamente desde el backend.</span>
        <span>Mostrando {filtrados.length} de {datos.length}</span>
      </div>
    </div>
  );
}
