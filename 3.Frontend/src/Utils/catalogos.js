// ─────────────────────────────────────────────────────────────
// catalogos.js · Listas y utilidades compartidas por varias vistas.
// ─────────────────────────────────────────────────────────────

// Tipos de documento (código + nombre). "OTRO" cubre cualquier documento no listado.
export const TIPOS_DOCUMENTO = [
  { valor: 'CC', etiqueta: 'CC · Cédula de ciudadanía' },
  { valor: 'TI', etiqueta: 'TI · Tarjeta de identidad' },
  { valor: 'CE', etiqueta: 'CE · Cédula de extranjería' },
  { valor: 'PPT', etiqueta: 'PPT · Permiso por Protección Temporal' },
  { valor: 'PA', etiqueta: 'PA · Pasaporte' },
  { valor: 'RC', etiqueta: 'RC · Registro civil' },
  { valor: 'PEP', etiqueta: 'PEP · Permiso especial de permanencia' },
  { valor: 'CD', etiqueta: 'CD · Documento alfanumérico' },
  { valor: 'SC', etiqueta: 'SC · Salvoconducto' },
  { valor: 'OTRO', etiqueta: 'Otro' }
];

// Fecha de hoy en hora LOCAL (toISOString usaría UTC y en Colombia, después de las 7 pm, daría el día siguiente).
export const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const nombreCompleto = (p) => (p ? `${p.nombres || ''} ${p.apellidos || ''}`.trim() : '');
