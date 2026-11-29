// ─────────────────────────────────────────────────────────────
// Card.jsx · Tarjetas reutilizables.
//   • Card      → contenedor blanco con borde (opcionalmente con título e ícono).
//   • StatCard  → tarjeta de indicador numérico (usada en Dashboard).
// ─────────────────────────────────────────────────────────────
export default function Card({ titulo, subtitulo, icono: Icono, className = '', children }) {
  return (
    <div className={`content-card ${className}`.trim()}>
      {titulo && (
        <div className="panel-heading">
          <div><h2>{titulo}</h2><span>{subtitulo}</span></div>
          {Icono && <Icono size={20}/>}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({ etiqueta, valor, icono: Icono, color, nota = 'Registros actuales' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icono size={21}/></div>
      <div><span>{etiqueta}</span><strong>{valor ?? 0}</strong><small>{nota}</small></div>
    </div>
  );
}
