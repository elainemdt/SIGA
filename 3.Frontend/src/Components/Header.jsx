// ─────────────────────────────────────────────────────────────
// Header.jsx · Encabezado de cada página: etiqueta pequeña, título,
// descripción y (opcional) un botón de acción a la derecha.
// El botón se pasa como "children".
// ─────────────────────────────────────────────────────────────
export default function Header({ etiqueta, titulo, descripcion, className = '', children }) {
  return (
    <div className={`page-heading ${className}`.trim()}>
      <div>
        <div className="eyebrow">{etiqueta}</div>
        <h1>{titulo}</h1>
        <p>{descripcion}</p>
      </div>
      {children}
    </div>
  );
}
