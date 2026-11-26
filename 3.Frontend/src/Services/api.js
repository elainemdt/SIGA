// ─────────────────────────────────────────────────────────────
// api.js · Cliente HTTP central del frontend.
// Es el ÚNICO archivo que usa fetch(). Todos los demás servicios
// (usuarioService, fichaService, etc.) se apoyan en él.
// ─────────────────────────────────────────────────────────────

// La URL base viene del archivo .env (VITE_API_URL). Si no existe, usa localhost.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Convierte la respuesta de error del backend en un texto legible.
// Tu GlobalExceptionHandler responde: { mensaje: '...', errores: { campo: 'detalle' } }
function mensajeDeError(data, status) {
  if (typeof data === 'string' && data) return data;
  const base = data?.mensaje || data?.message || data?.error;
  const detalles = data?.errores && typeof data.errores === 'object'
    ? Object.values(data.errores).join(', ')
    : null;
  if (base && detalles) return `${base}: ${detalles}`;
  return base || detalles || `Error ${status}: la solicitud no pudo completarse.`;
}

// Función base: hace la petición, interpreta el JSON y lanza Error si algo falla.
export async function request(path, options = {}) {
  const config = {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, config);
  } catch {
    throw new Error('No fue posible conectar con el backend. Verifica que Spring Boot esté ejecutándose en el puerto 8080.');
  }

  if (response.status === 204) return null; // DELETE responde 204 sin cuerpo

  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!response.ok) throw new Error(mensajeDeError(data, response.status));
  return data;
}

// Fábrica de servicios CRUD: genera listar / obtener / crear / actualizar / eliminar
// para cualquier recurso del backend (usuarios, aprendices, fichas...).
export function crearServicio(recurso) {
  return {
    listar: () => request(`/${recurso}`),
    obtener: (id) => request(`/${recurso}/${id}`),
    crear: (datos) => request(`/${recurso}`, { method: 'POST', body: JSON.stringify(datos) }),
    actualizar: (id, datos) => request(`/${recurso}/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),
    eliminar: (id) => request(`/${recurso}/${id}`, { method: 'DELETE' })
  };
}
