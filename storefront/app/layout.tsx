import type { Metadata } from "next";
import type { ReactNode } from "react";

import { CartShell } from "@/components/cart-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NG Gaming | Hardware para tu próximo nivel",
    template: "%s | NG Gaming",
  },
  description:
    "Componentes, periféricos y tecnología para armar o actualizar tu setup gaming. Tienda online de Argentina con precios en pesos argentinos.",
  applicationName: "NG Gaming",
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "NG Gaming",
    title: "NG Gaming | Hardware para tu próximo nivel",
    description:
      "Componentes y periféricos para armar tu setup gaming en Argentina.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es-AR">
      <body>
        <a className="skip-link" href="#contenido-principal">
          Saltar al contenido
        </a>
        <CartShell>
          <SiteHeader />
          {children}
          <SiteFooter />
        </CartShell>
      </body>
    </html>
  );
}