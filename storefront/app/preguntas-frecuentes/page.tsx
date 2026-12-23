import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Información inicial sobre compras, envíos y precios en NG Gaming.",
};

const questions = [
  {
    question: "¿Qué voy a encontrar en NG Gaming?",
    answer:
      "El catálogo reúne componentes y periféricos para gaming. Cada ficha muestra la información y disponibilidad publicada para el producto.",
  },
  {
    question: "¿En qué moneda se muestran los precios?",
    answer: "Los precios de la tienda se expresarán en pesos argentinos (ARS).",
  },
  {
    question: "¿Cómo se coordina el envío?",
    answer:
      "En esta primera etapa, el envío se cotiza y coordina luego de compartir la dirección. El sitio todavía no calcula tarifas automáticamente.",
  },
  {
    question: "¿Puedo pagar directamente desde la web?",
    answer:
      "El pago online todavía no está habilitado. Antes de confirmar una compra, habrá que coordinar disponibilidad, envío y forma de pago.",
  },
  {
    question: "¿Cómo consulto por un producto?",
    answer:
      "Podés revisar la ficha del producto para ver sus características, precio y disponibilidad. La coordinación de pedidos y contacto directo se incorporará en la siguiente etapa.",
  },
];

export default function FrequentlyAskedQuestionsPage() {
  return (
    <main className="info-page page-wrap" id="contenido-principal">
      <div className="info-page__intro">
        <p className="eyebrow">Antes de elegir</p>
        <h1>Preguntas frecuentes.</h1>
        <p className="info-page__lead">
          Una guía inicial sobre la tienda, los envíos y la experiencia de
          compra en NG Gaming.
        </p>
      </div>

      <section aria-label="Respuestas a preguntas frecuentes" className="faq-list">
        {questions.map((item, index) => (
          <details className="faq-item" key={item.question} open={index === 0}>
            <summary>
              <span>{item.question}</span>
              <span aria-hidden="true" className="faq-item__toggle" />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <p className="provisional-note">
        Esta información es inicial y puede actualizarse cuando se habilite el
        catálogo y se definan las condiciones comerciales finales.
      </p>
    </main>
  );
}