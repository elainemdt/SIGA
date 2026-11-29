// ─────────────────────────────────────────────────────────────
// Footer.jsx · Pie de página con el año actual calculado automáticamente.
// ─────────────────────────────────────────────────────────────
export default function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} SIGA · Sistema Integral de Gestión de Aprendices</span>
    </footer>
  );
}
