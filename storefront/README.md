# NG Gaming — tienda web

Sitio público de NG Gaming, separado del panel administrativo. Incluye la estructura de la tienda y un catálogo conectado a los endpoints públicos de productos y categorías del backend. El carrito y los pedidos por WhatsApp se incorporarán en una rama posterior.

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

Los textos de preguntas frecuentes y políticas son una base provisional. Revisarlos y reemplazarlos con las condiciones comerciales definitivas antes de publicar la tienda.