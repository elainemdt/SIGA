// ─────────────────────────────────────────────────────────────
// validaciones.js · Reglas de validación POR CAMPO para todos los formularios.
//
// Cada campo (por su "nombre") tiene:
//   filtrar(valor, form) → limpia lo que el usuario escribe (ej.: quita números en un nombre).
//   validar(valor, form, contexto) → devuelve el mensaje de error o '' si es válido.
//   input → atributos del <input> (maxLength, inputMode, tipo).
// "contexto" es el tipo de formulario ('instructor', 'aprendiz', 'usuario'...).
// Estas reglas replican las del backend (Validaciones.java) para avisar antes de enviar.
// ─────────────────────────────────────────────────────────────

const LETRAS = /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const vacio = (v) => v === '' || v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
const texto = (v) => String(v ?? '').trim();

// ── Filtros: lo que se permite escribir ──
const soloLetras = (v) => String(v ?? '').replace(/[^\p{L}\p{M} ]/gu, '').replace(/^ +/, '').replace(/ {2,}/g, ' ');
const soloDigitos = (v) => String(v ?? '').replace(/\D/g, '');
const alfanumerico = (v) => String(v ?? '').replace(/[^A-Za-z0-9]/g, '');
const decimal = (v) => {
  const t = String(v ?? '').replace(',', '.').replace(/[^0-9.]/g, '');
  const i = t.indexOf('.');
  return i === -1 ? t.slice(0, 1) : `${t.slice(0, 1)}.${t.slice(i + 1).replace(/\./g, '').slice(0, 1)}`;
};

// ── Fechas ──
const hoyLocal = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const aFecha = (v) => new Date(`${v}T00:00:00`);
const fechaReal = (v) => {
  const f = aFecha(v);
  return !Number.isNaN(f.getTime()) && f.toISOString().slice(0, 10) === v && f.getFullYear() >= 1900 && f.getFullYear() <= 2100;
};
const edadDe = (f) => {
  const h = hoyLocal();
  let edad = h.getFullYear() - f.getFullYear();
  if (h.getMonth() < f.getMonth() || (h.getMonth() === f.getMonth() && h.getDate() < f.getDate())) edad--;
  return edad;
};

// ── Fábricas de reglas ──
const requeridoSelect = (etiqueta) => (v) => (vacio(v) ? `Selecciona ${etiqueta}.` : '');

const nombreLetras = ({ etiqueta, max, min = 2 }) => ({
  filtrar: soloLetras,
  input: { maxLength: max },
  validar: (v) => {
    const t = texto(v);
    if (!t) return `${etiqueta} es obligatorio.`;
    if (!LETRAS.test(t)) return `${etiqueta} solo admite letras y espacios.`;
    if (t.length < min) return `${etiqueta} debe tener al menos ${min} letras.`;
    if (t.length > max) return `${etiqueta} admite máximo ${max} caracteres.`;
    return '';
  }
});

const TIPOS_NUMERICOS = ['RC', 'TI', 'CC', 'CE', 'PPT', 'PEP', 'SC'];

export const REGLAS = {
  tipoDocumento: { validar: requeridoSelect('un tipo de documento') },

  numeroDocumento: {
    filtrar: (v, form, contexto) => contexto === 'instructor'
      ? soloDigitos(v).slice(0, 10)
      : (TIPOS_NUMERICOS.includes(form.tipoDocumento) ? soloDigitos(v) : alfanumerico(v)),
    input: { maxLength: 20 },
    validar: (v, form, contexto) => {
      const t = texto(v);
      if (!t) return 'El número de documento es obligatorio.';
      if (contexto === 'instructor') {
        if (!/^[0-9]+$/.test(t)) return 'El documento del instructor solo admite números.';
        if (t.length < 6 || t.length > 10) return 'El documento debe tener entre 6 y 10 dígitos.';
        return '';
      }
      if (t.length > 20) return 'El documento admite máximo 20 caracteres.';
      if (TIPOS_NUMERICOS.includes(form.tipoDocumento)) return /^[0-9]+$/.test(t) ? '' : `El documento tipo ${form.tipoDocumento} solo admite números.`;
      return /^[A-Za-z0-9]+$/.test(t) ? '' : 'El documento solo admite letras y números, sin espacios ni símbolos.';
    }
  },

  nombres: nombreLetras({ etiqueta: 'Los nombres', max: 100 }),
  apellidos: nombreLetras({ etiqueta: 'Los apellidos', max: 100 }),
  especialidad: nombreLetras({ etiqueta: 'La especialidad', max: 120 }),
  nombre: nombreLetras({ etiqueta: 'El nombre', max: 200, min: 3 }),
  programa: nombreLetras({ etiqueta: 'El programa de formación', max: 150, min: 3 }),

  correo: {
    filtrar: (v) => String(v ?? '').replace(/\s/g, ''),
    input: { maxLength: 120 },
    validar: (v) => {
      const t = texto(v);
      if (!t) return 'El correo es obligatorio.';
      if (!EMAIL.test(t)) return 'Escribe un correo válido, por ejemplo nombre@dominio.com.';
      if (t.length > 120) return 'El correo admite máximo 120 caracteres.';
      return '';
    }
  },

  telefono: {
    filtrar: soloDigitos,
    input: { maxLength: 10, inputMode: 'numeric' },
    validar: (v) => {
      const t = texto(v);
      if (!t) return 'El teléfono es obligatorio.';
      if (!/^[0-9]+$/.test(t)) return 'El teléfono solo admite números.';
      if (t.length < 7 || t.length > 10) return 'El teléfono debe tener entre 7 y 10 dígitos.';
      return '';
    }
  },

  numeroFicha: {
    filtrar: soloDigitos,
    input: { maxLength: 20, inputMode: 'numeric' },
    validar: (v) => {
      const t = texto(v);
      if (!t) return 'El número de ficha es obligatorio.';
      if (!/^[0-9]+$/.test(t)) return 'El número de ficha solo admite números.';
      if (t.length < 4) return 'El número de ficha debe tener al menos 4 dígitos.';
      return '';
    }
  },

  codigo: {
    filtrar: soloDigitos,
    input: { maxLength: 30, inputMode: 'numeric' },
    validar: (v) => {
      const t = texto(v);
      if (!t) return 'El código es obligatorio.';
      if (!/^[0-9]+$/.test(t)) return 'El código solo admite números.';
      return '';
    }
  },

  duracionHoras: {
    filtrar: (v) => soloDigitos(v).slice(0, 5),
    input: { tipo: 'text', inputMode: 'numeric', maxLength: 5 },
    validar: (v) => {
      const t = texto(v);
      if (!t) return 'La duración en horas es obligatoria.';
      if (Number(t) <= 0) return 'La duración debe ser mayor que cero horas.';
      return '';
    }
  },

  descripcion: {
    input: { maxLength: 500 },
    validar: (v) => {
      const t = texto(v);
      if (!t) return 'La descripción es obligatoria.';
      if (t.length < 10) return 'La descripción debe tener al menos 10 caracteres.';
      if (t.length > 500) return 'La descripción admite máximo 500 caracteres.';
      return '';
    }
  },

  observaciones: {
    input: { maxLength: 500 },
    validar: (v) => (texto(v).length > 500 ? 'Las observaciones admiten máximo 500 caracteres.' : '')
  },

  calificacion: {
    filtrar: decimal,
    input: { tipo: 'text', inputMode: 'decimal', maxLength: 3 },
    validar: (v) => {
      const t = texto(v);
      if (!t) return 'La calificación es obligatoria.';
      if (!/^[0-9](\.[0-9])?$/.test(t)) return 'Escribe una nota válida con máximo un decimal, por ejemplo 4.5.';
      if (Number(t) < 0 || Number(t) > 5) return 'La calificación debe estar entre 0.0 y 5.0.';
      return '';
    }
  },

  fechaNacimiento: {
    validar: (v, form, contexto) => {
      if (vacio(v)) return 'La fecha de nacimiento es obligatoria.';
      if (!fechaReal(v)) return 'Ingresa una fecha válida entre 1900 y 2100.';
      const f = aFecha(v);
      if (f >= hoyLocal()) return 'La fecha de nacimiento debe ser anterior a hoy.';
      const edad = edadDe(f);
      const min = contexto === 'instructor' ? 18 : 14;
      if (edad < min || edad >= 90) return `La edad debe estar entre ${min} y 89 años.`;
      return '';
    }
  },

  fechaInicio: {
    validar: (v) => {
      if (vacio(v)) return 'La fecha de inicio es obligatoria.';
      return fechaReal(v) ? '' : 'Ingresa una fecha válida entre 1900 y 2100.';
    }
  },

  fechaFin: {
    validar: (v, form) => {
      if (vacio(v)) return 'La fecha de finalización es obligatoria.';
      if (!fechaReal(v)) return 'Ingresa una fecha válida entre 1900 y 2100.';
      if (form.fechaInicio && fechaReal(form.fechaInicio) && v < form.fechaInicio) return 'La fecha de finalización no puede ser anterior a la de inicio.';
      return '';
    }
  },

  fecha: {
    validar: (v) => {
      if (vacio(v)) return 'La fecha de evaluación es obligatoria.';
      if (!fechaReal(v)) return 'Ingresa una fecha válida entre 1900 y 2100.';
      if (aFecha(v) > hoyLocal()) return 'La fecha de evaluación no puede ser futura.';
      return '';
    }
  }
};

// Valida un campo del formulario. Devuelve el mensaje de error o ''.
export function validarCampo(campo, form, contexto) {
  const valor = form[campo.nombre];
  const regla = REGLAS[campo.nombre];
  if (regla) return regla.validar(valor, form, contexto);
  if (campo.tipo === 'select') return campo.requerido ? requeridoSelect(campo.etiqueta.toLowerCase())(valor) : '';
  if (campo.requerido && vacio(valor)) return `${campo.etiqueta} es obligatorio.`;
  return '';
}

// Limpia lo que escribe el usuario según el campo.
export function filtrarValor(nombre, valor, form, contexto) {
  const regla = REGLAS[nombre];
  return regla?.filtrar ? regla.filtrar(valor, form, contexto) : valor;
}
