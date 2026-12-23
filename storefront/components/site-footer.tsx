import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-wrap">
        <div className="site-footer__main">
          <Link aria-label="NG Gaming, ir al inicio" className="brand brand--footer" href="/">
            <span aria-hidden="true" className="brand__symbol">
              NG
            </span>
            <span className="brand__wordmark">
              <strong>NG</strong>
              <span>GAMING</span>
            </span>
          </Link>
          <p>Hardware y periféricos para llevar tu setup a otro nivel.</p>
          <nav aria-label="Enlaces del pie de página" className="footer-links">
            <Link href="/catalogo">Catálogo</Link>
            <Link href="/carrito">Mi carrito</Link>
            <Link href="/nosotros">Nosotros</Link>
            <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
            <Link href="/politicas">Políticas</Link>
          </nav>
        </div>
        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} NG Gaming</span>
          <span>Argentina · Precios en ARS</span>
        </div>
      </div>
    </footer>
  );
}