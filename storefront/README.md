# NG Gaming — tienda web

Sitio público de NG Gaming, separado del panel administrativo. Incluye la estructura de la tienda, catálogo conectado a los endpoints públicos de productos y categorías del backend, y un carrito de consulta por WhatsApp.

## Requisitos

- Node.js 20.9 o superior
- npm

## Desarrollo local

Configurá `API_BASE_URL` para apuntar al backend. Por defecto, la tienda espera el backend local en `http://localhost:3001/api/v1`; iniciá el backend en ese puerto (`PORT=3001`) para no competir con el puerto 3000 de Next.js.

```bash
npm install
API_BASE_URL=http://localhost:3001/api/v1 npm run dev
```

Abrí `http://localhost:3000` para ver el sitio.

## Comprobaciones

```bash
npm run lint
npm run typecheck
npm run build
```

El catálogo ofrece búsqueda por nombre, filtros por categoría, tipo y marca, paginación y detalle con precio en ARS, disponibilidad e información técnica. Las solicitudes se hacen desde el servidor de Next.js, por lo que el navegador no requiere acceso CORS directo al backend.

El carrito se guarda en el navegador y permite actualizar cantidades o quitar productos. Para habilitar el botón de consulta, copiá `.env.example` a `.env.local` y configurá `NEXT_PUBLIC_WHATSAPP_NUMBER` con el teléfono del negocio en formato internacional, solo dígitos (por ejemplo, código de país + código de área + número; sin `+`, espacios ni guiones). Reiniciá Next.js después de modificar la variable. El mensaje de WhatsApp incluye un subtotal orientativo sin envío y solicita confirmación de stock y precio; no genera una compra ni realiza un cobro.

Los textos de preguntas frecuentes y políticas son una base provisional. Revisarlos y reemplazarlos con las condiciones comerciales definitivas antes de publicar la tienda.