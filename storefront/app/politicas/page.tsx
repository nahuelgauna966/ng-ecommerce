import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Políticas de compra",
  description: "Información provisional sobre las políticas de NG Gaming.",
};

export default function PoliciesPage() {
  return (
    <main className="info-page page-wrap" id="contenido-principal">
      <div className="info-page__intro">
        <p className="eyebrow">Información importante</p>
        <h1>Políticas de compra.</h1>
        <p className="info-page__lead">
          Queremos que tengas la información necesaria antes de elegir. Las
          condiciones definitivas se publicarán con el lanzamiento del catálogo.
        </p>
      </div>

      <div className="policy-banner">
        <span aria-hidden="true">i</span>
        <p>
          <strong>Contenido provisional.</strong> Esta página todavía no
          reemplaza los términos comerciales, de privacidad ni de garantía
          definitivos de NG Gaming.
        </p>
      </div>

      <section aria-label="Información inicial de compra" className="policy-grid">
        <article className="policy-card">
          <span className="policy-card__index">01 / PRECIOS</span>
          <h2>Moneda</h2>
          <p>Los precios publicados en la tienda se expresarán en pesos argentinos (ARS).</p>
        </article>
        <article className="policy-card">
          <span className="policy-card__index">02 / ENVÍOS</span>
          <h2>Coordinación</h2>
          <p>
            El costo de envío se confirmará luego de conocer la dirección. No
            hay cálculo automático de tarifas en esta etapa.
          </p>
        </article>
        <article className="policy-card">
          <span className="policy-card__index">03 / PAGOS</span>
          <h2>Confirmación</h2>
          <p>
            El pago online aún no está habilitado. La disponibilidad, el envío y
            la forma de pago deberán acordarse antes de confirmar la compra.
          </p>
        </article>
        <article className="policy-card">
          <span className="policy-card__index">04 / CAMBIOS</span>
          <h2>Condiciones finales</h2>
          <p>
            Las políticas de cambios, devoluciones, garantía y privacidad se
            publicarán y validarán antes de habilitar ventas.
          </p>
        </article>
      </section>
    </main>
  );
}