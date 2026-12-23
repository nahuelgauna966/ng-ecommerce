import Link from "next/link";

const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
  { href: "/politicas", label: "Políticas" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner page-wrap">
        <Link aria-label="NG Gaming, ir al inicio" className="brand" href="/">
          <span aria-hidden="true" className="brand__symbol">
            NG
          </span>
          <span className="brand__wordmark">
            <strong>NG</strong>
            <span>GAMING</span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="site-nav">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <Link className="header-cta" href="/preguntas-frecuentes">
          Cómo comprar <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}