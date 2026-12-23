import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Conocé NG Gaming y nuestra propuesta de hardware para gaming.",
};

export default function AboutPage() {
  return (
    <main className="info-page page-wrap" id="contenido-principal">
      <div className="info-page__intro">
        <p className="eyebrow">Quiénes somos</p>
        <h1>Tu próxima partida empieza acá.</h1>
        <p className="info-page__lead">
          NG Gaming nace para acercar componentes, periféricos y tecnología a
          quienes disfrutan crear su propio espacio para jugar.
        </p>
      </div>

      <section className="about-story">
        <div className="about-story__mark" aria-hidden="true">NG<span> / 01</span></div>
        <div>
          <p className="eyebrow">Nuestra idea</p>
          <h2>Un buen setup se construye pieza por pieza.</h2>
          <p>
            Creemos que cada equipo cuenta una historia distinta: una primera
            PC, una mejora esperada o el espacio que acompaña cada partida.
            Queremos ayudarte a encontrar el hardware que encaje con la tuya.
          </p>
          <p>
            Estamos preparando una experiencia clara para explorar productos,
            comparar opciones y coordinar tu compra desde Argentina.
          </p>
        </div>
      </section>

      <section className="about-values" aria-label="La propuesta de NG Gaming">
        <article>
          <span>01</span>
          <h3>Hecho para explorar</h3>
          <p>Una tienda enfocada en componentes y periféricos para gaming.</p>
        </article>
        <article>
          <span>02</span>
          <h3>Claro desde el inicio</h3>
          <p>Precios expresados en pesos argentinos y condiciones para consultar antes de comprar.</p>
        </article>
        <article>
          <span>03</span>
          <h3>A tu propio ritmo</h3>
          <p>Armá desde cero o elegí el próximo upgrade para tu equipo actual.</p>
        </article>
      </section>

      <div className="info-page__footer-cta">
        <p>¿Querés saber cómo será la experiencia de compra?</p>
        <Link className="text-link" href="/preguntas-frecuentes">
          Leé las preguntas frecuentes <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}