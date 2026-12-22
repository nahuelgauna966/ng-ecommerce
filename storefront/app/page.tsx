import Link from "next/link";

const highlights = [
  {
    number: "01",
    title: "Elegí tu próximo upgrade",
    description:
      "Componentes y periféricos para construir un equipo desde cero o mejorar el que ya tenés.",
  },
  {
    number: "02",
    title: "Encontrá lo que va con vos",
    description:
      "Una experiencia pensada para explorar hardware gaming sin perderte entre especificaciones.",
  },
  {
    number: "03",
    title: "Coordiná tu compra",
    description:
      "Consultá disponibilidad y coordiná el envío antes de confirmar tu pedido.",
  },
];

export default function HomePage() {
  return (
    <main id="contenido-principal">
      <section aria-labelledby="hero-title" className="hero page-wrap">
        <div className="hero__copy">
          <p className="eyebrow">
            <span aria-hidden="true" className="eyebrow__dot" />
            Tecnología para tu setup
          </p>
          <h1 id="hero-title">
            Jugá a tu manera.
            <br />
            <span>Subí de nivel.</span>
          </h1>
          <p className="hero__description">
            Componentes, periféricos y hardware para armar una PC que se sienta
            realmente tuya.
          </p>
          <div className="hero__actions">
            <Link className="button button--primary" href="/nosotros">
              Conocé NG Gaming <span aria-hidden="true">↗</span>
            </Link>
            <Link className="button button--text" href="/preguntas-frecuentes">
              Cómo funciona <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="hero__note">
            <span aria-hidden="true" className="hero__note-icon">
              AR
            </span>
            <span>Una tienda gamer argentina, con precios en pesos.</span>
          </div>
        </div>

        <div aria-label="Ilustración abstracta de un setup gaming" className="hero-art" role="img">
          <div className="hero-art__orbit hero-art__orbit--one" />
          <div className="hero-art__orbit hero-art__orbit--two" />
          <div className="hero-art__glow" />
          <div className="hero-art__screen">
            <div className="hero-art__screen-top">
              <span />
              <span />
              <span />
              <small>NG / SYSTEM 01</small>
            </div>
            <div className="hero-art__screen-content">
              <span className="hero-art__system-label">BUILD YOUR NEXT</span>
              <span className="hero-art__system-name">LEVEL_</span>
              <span className="hero-art__system-line" />
              <span className="hero-art__system-caption">READY WHEN YOU ARE</span>
            </div>
            <div className="hero-art__screen-base" />
          </div>
          <div className="hero-art__chip hero-art__chip--top">
            <span className="hero-art__chip-mark">✳</span>
            <span>HARDWARE<br />SIN LÍMITES</span>
          </div>
          <div className="hero-art__chip hero-art__chip--bottom">
            <span className="hero-art__chip-pulse" />
            <span>YOUR SETUP<br />STARTS HERE</span>
          </div>
          <span aria-hidden="true" className="hero-art__cross hero-art__cross--one">+</span>
          <span aria-hidden="true" className="hero-art__cross hero-art__cross--two">+</span>
        </div>

        <div aria-hidden="true" className="hero__scroll-cue">
          <span />
          <span>Deslizá para explorar</span>
        </div>
      </section>

      <section aria-label="Lo que vas a encontrar" className="intro-strip">
        <div className="page-wrap intro-strip__inner">
          <span>COMPONENTES</span>
          <i aria-hidden="true" />
          <span>PERIFÉRICOS</span>
          <i aria-hidden="true" />
          <span>SETUPS A TU MEDIDA</span>
          <i aria-hidden="true" />
          <span>NG GAMING</span>
        </div>
      </section>

      <section aria-labelledby="experience-title" className="experience page-wrap" id="propuesta">
        <div className="section-heading">
          <p className="eyebrow">A tu ritmo, a tu manera</p>
          <h2 id="experience-title">
            Tu setup. <span>Tus reglas.</span>
          </h2>
          <p>
            Desde la primera pieza hasta ese upgrade que venís pensando. La
            tecnología correcta empieza por saber qué querés hacer.
          </p>
        </div>

        <div className="highlight-grid">
          {highlights.map((highlight) => (
            <article className="highlight-card" key={highlight.number}>
              <span className="highlight-card__number">{highlight.number}</span>
              <div aria-hidden="true" className="highlight-card__arrow">↗</div>
              <h3>{highlight.title}</h3>
              <p>{highlight.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="launch-title" className="launch-panel page-wrap">
        <div className="launch-panel__inner">
          <div>
            <p className="eyebrow">NG Gaming · Argentina</p>
            <h2 id="launch-title">El próximo nivel empieza con una buena elección.</h2>
            <p>
              Estamos preparando una nueva forma de encontrar hardware para tu
              setup. Mientras tanto, conocé más sobre la tienda y cómo será la
              experiencia de compra.
            </p>
          </div>
          <Link className="button button--light" href="/preguntas-frecuentes">
            Ver preguntas frecuentes <span aria-hidden="true">↗</span>
          </Link>
          <span aria-hidden="true" className="launch-panel__decoration">NG</span>
        </div>
      </section>
    </main>
  );
}