import { Client } from 'pg';
import * as dotenv from 'dotenv';
import * as bcrypt from 'bcrypt';
import { E2E_BASE_URL } from './e2e-server.config';

dotenv.config();

interface AuthResponse {
  access_token?: string;
}

interface CategoryResponse {
  id?: number;
  name?: string;
}

interface ProductResponse {
  id?: number;
  name?: string;
  price?: number | string;
}

interface StockResponse {
  quantity?: number;
}

interface OrderDetailResponse {
  id?: number;
  quantity?: number;
  unitPrice?: number | string;
  product?: { id?: number; name?: string };
}

interface OrderResponse {
  id?: number;
  status?: string;
  total?: number | string;
  user?: { id?: number } | null;
  guestName?: string | null;
  guestEmail?: string | null;
  guestDniCuit?: string | null;
  shippingStreet?: string | null;
  orderDetails?: OrderDetailResponse[];
  message?: string;
}

interface GuestOrderConfirmationResponse {
  orderNumber?: string;
  status?: string;
  message?: string;
}

interface AdminOrdersResponse {
  data?: OrderResponse[];
}

async function parseJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

/**
 * Test e2e del flujo completo de pedidos (NE-45), corrido contra una
 * instancia real y compilada del backend (ver global-setup.ts), igual que
 * auth.e2e-spec.ts.
 */
describe('Orders flow (e2e)', () => {
  const db = new Client({ connectionString: process.env.DATABASE_URL });

  const runId = Date.now();
  const customerEmail = `e2e-orders-customer-${runId}@test.com`;
  const otherCustomerEmail = `e2e-orders-other-${runId}@test.com`;
  const adminEmail = `e2e-orders-admin-${runId}@test.com`;
  const password = 'secret123';
  const categoryName = `E2E Orders Categoría ${runId}`;
  const productAName = `E2E Producto A ${runId}`;
  const productBName = `E2E Producto B ${runId}`;

  const productAStock = 5;
  const productBStock = 3;
  const productAPrice = 100;
  const productBPrice = 50;

  let customerToken: string;
  let otherCustomerToken: string;
  let adminToken: string;
  let productAId: number;
  let productBId: number;
  let createdOrderId: number;
  let guestOrderId: number;
  const additionalGuestOrderIds: number[] = [];

  beforeAll(async () => {
    await db.connect();

    // Admin sembrado directo en la DB (no hay endpoint público para
    // auto-asignarse ese rol).
    // auto-asignarse ese rol).
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query(
      `INSERT INTO users (name, email, password, role, "isActive")
       VALUES ($1, $2, $3, 'admin', true)`,
      ['E2E Orders Admin', adminEmail, hashedPassword],
    );

    const adminLogin = await fetch(`${E2E_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password }),
    });
    adminToken = (await parseJson<AuthResponse>(adminLogin))
      .access_token as string;

    await fetch(`${E2E_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'E2E Orders Customer',
        email: customerEmail,
        password,
      }),
    });
    const customerLogin = await fetch(`${E2E_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: customerEmail, password }),
    });
    customerToken = (await parseJson<AuthResponse>(customerLogin))
      .access_token as string;

    await fetch(`${E2E_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'E2E Orders Other Customer',
        email: otherCustomerEmail,
        password,
      }),
    });
    const otherLogin = await fetch(`${E2E_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: otherCustomerEmail, password }),
    });
    otherCustomerToken = (await parseJson<AuthResponse>(otherLogin))
      .access_token as string;

    const categoryRes = await fetch(`${E2E_BASE_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: categoryName }),
    });
    const categoryId = (await parseJson<CategoryResponse>(categoryRes))
      .id as number;

    const productARes = await fetch(`${E2E_BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: productAName,
        price: productAPrice,
        categoryId,
        initialStock: productAStock,
      }),
    });
    productAId = (await parseJson<ProductResponse>(productARes)).id as number;

    const productBRes = await fetch(`${E2E_BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: productBName,
        price: productBPrice,
        categoryId,
        initialStock: productBStock,
      }),
    });
    productBId = (await parseJson<ProductResponse>(productBRes)).id as number;
  }, 20000);

  afterAll(async () => {
    if (typeof createdOrderId === 'number') {
      await db.query('DELETE FROM orders WHERE id = $1', [createdOrderId]);
    }
    if (typeof guestOrderId === 'number') {
      await db.query('DELETE FROM orders WHERE id = $1', [guestOrderId]);
    }
    for (const orderId of additionalGuestOrderIds) {
      await db.query('DELETE FROM orders WHERE id = $1', [orderId]);
    }
    await db.query('DELETE FROM products WHERE name = ANY($1)', [
      [productAName, productBName],
    ]);
    await db.query('DELETE FROM categories WHERE name = $1', [categoryName]);
    await db.query('DELETE FROM users WHERE email = ANY($1)', [
      [customerEmail, otherCustomerEmail, adminEmail],
    ]);
    await db.end();
  });

  describe('POST /orders/guest', () => {
    it('crea un pedido sin autenticar, no asocia un email registrado y no expone PII', async () => {
      const email = customerEmail;
      const dniCuit = '27123456';
      const res = await fetch(`${E2E_BASE_URL}/orders/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: '  Cliente Invitado  ',
            email: ` ${email} `,
            phone: '+5491123456789',
            dniCuit,
          },
          shippingAddress: {
            street: 'Av. Corrientes',
            streetNumber: '1234',
            city: 'CABA',
            province: 'Buenos Aires',
            postalCode: 'C1043AAZ',
          },
          items: [{ productId: productBId, quantity: 2 }],
        }),
      });
      const body = await parseJson<GuestOrderConfirmationResponse>(res);
      guestOrderId = Number(body.orderNumber);

      expect(res.status).toBe(201);
      expect(guestOrderId).toBeGreaterThan(0);
      expect(body.status).toBe('pending');
      expect(body.message).toMatch(/Pedido recibido/);
      expect(Object.keys(body).sort()).toEqual(
        ['message', 'orderNumber', 'status'].sort(),
      );
      expect(JSON.stringify(body)).not.toContain(email);
      expect(JSON.stringify(body)).not.toContain(dniCuit);
      expect(JSON.stringify(body)).not.toContain('Corrientes');

      const saved = await db.query(
        'SELECT "userId", "guestName", "guestEmail", "guestDniCuit", "shippingStreet", total FROM orders WHERE id = $1',
        [guestOrderId],
      );
      expect(saved.rows[0]).toMatchObject({
        userId: null,
        guestName: 'Cliente Invitado',
        guestEmail: email,
        guestDniCuit: dniCuit,
        shippingStreet: 'Av. Corrientes',
        total: '100.00',
      });
    });

    it('rechaza datos de contacto o dirección inválidos', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: 'Invitado',
            email: 'no-es-email',
            phone: '123',
            dniCuit: 'abc',
          },
          shippingAddress: {
            street: ' ',
            streetNumber: '1',
            city: 'CABA',
            province: 'Buenos Aires',
            postalCode: '1',
          },
          items: [{ productId: productAId, quantity: 1 }],
        }),
      });

      expect(res.status).toBe(400);
    });

    it('evita sobreventa ante dos pedidos simultáneos por el mismo stock', async () => {
      const makeOrder = () =>
        fetch(`${E2E_BASE_URL}/orders/guest`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customer: {
              name: 'Compra concurrente',
              email: 'concurrente@example.com',
              phone: '+5491123456789',
              dniCuit: '27123456',
            },
            shippingAddress: {
              street: 'Av. Corrientes',
              streetNumber: '1234',
              city: 'CABA',
              province: 'Buenos Aires',
              postalCode: 'C1043AAZ',
            },
            items: [{ productId: productAId, quantity: 4 }],
          }),
        });
      const responses = await Promise.all([makeOrder(), makeOrder()]);
      const statuses = responses.map((response) => response.status).sort();

      expect(statuses).toEqual([201, 400]);
      const successfulResponse = responses.find(
        (response) => response.status === 201,
      )!;
      const confirmation =
        await parseJson<GuestOrderConfirmationResponse>(successfulResponse);
      const orderId = Number(confirmation.orderNumber);
      additionalGuestOrderIds.push(orderId);

      const stockBeforeRestore = await db.query<{ quantity: number }>(
        'SELECT quantity FROM stock WHERE "productId" = $1',
        [productAId],
      );
      expect(Number(stockBeforeRestore.rows[0].quantity)).toBe(1);

      const cancellation = await fetch(
        `${E2E_BASE_URL}/orders/${orderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status: 'cancelled' }),
        },
      );
      expect(cancellation.status).toBe(200);
      const stockAfterRestore = await db.query<{ quantity: number }>(
        'SELECT quantity FROM stock WHERE "productId" = $1',
        [productAId],
      );
      expect(Number(stockAfterRestore.rows[0].quantity)).toBe(productAStock);
    });

    it('permite a administración buscar el correo del pedido invitado y devolver su snapshot', async () => {
      const res = await fetch(
        `${E2E_BASE_URL}/orders?search=${encodeURIComponent(customerEmail)}`,
        { headers: { Authorization: `Bearer ${adminToken}` } },
      );
      const body = await parseJson<AdminOrdersResponse>(res);
      const guestOrder = body.data?.find((order) => order.id === guestOrderId);

      expect(res.status).toBe(200);
      expect(guestOrder).toMatchObject({
        guestName: 'Cliente Invitado',
        guestEmail: customerEmail,
        guestDniCuit: '27123456',
        shippingStreet: 'Av. Corrientes',
      });
      expect(guestOrder?.user).toBeNull();
    });
  });

  describe('PATCH /orders/:id/status guest cancellation', () => {
    it('restituye stock una sola vez cuando administración cancela el pedido', async () => {
      const beforeCancellation = await db.query<{ quantity: number }>(
        'SELECT quantity FROM stock WHERE "productId" = $1',
        [productBId],
      );
      expect(Number(beforeCancellation.rows[0].quantity)).toBe(
        productBStock - 2,
      );

      const cancel = () =>
        fetch(`${E2E_BASE_URL}/orders/${guestOrderId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status: 'cancelled' }),
        });

      const cancellationResponses = await Promise.all([cancel(), cancel()]);
      expect(
        cancellationResponses.map((response) => response.status).sort(),
      ).toEqual([200, 400]);
      const successfulCancellation = cancellationResponses.find(
        (response) => response.status === 200,
      )!;
      expect(
        (await parseJson<OrderResponse>(successfulCancellation)).status,
      ).toBe('cancelled');

      const afterCancellation = await db.query<{ quantity: number }>(
        'SELECT quantity FROM stock WHERE "productId" = $1',
        [productBId],
      );
      expect(Number(afterCancellation.rows[0].quantity)).toBe(productBStock);
    });
  });

  describe('POST /orders', () => {
    it('crea un pedido con status pending y calcula el total correctamente', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          items: [
            { productId: productAId, quantity: 2 },
            { productId: productBId, quantity: 1 },
          ],
        }),
      });
      const body = await parseJson<OrderResponse>(res);

      expect(res.status).toBe(201);
      expect(body.status).toBe('pending');
      expect(Number(body.total)).toBe(productAPrice * 2 + productBPrice * 1);
      expect(body.orderDetails).toHaveLength(2);

      createdOrderId = body.id as number;
    });

    it('descuenta el stock de cada producto pedido', async () => {
      const stockA = await fetch(`${E2E_BASE_URL}/stock/${productAId}`);
      const stockB = await fetch(`${E2E_BASE_URL}/stock/${productBId}`);

      const bodyA = await parseJson<StockResponse>(stockA);
      const bodyB = await parseJson<StockResponse>(stockB);

      expect(bodyA.quantity).toBe(productAStock - 2);
      expect(bodyB.quantity).toBe(productBStock - 1);
    });

    it('rechaza el pedido si el stock es insuficiente', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          items: [{ productId: productBId, quantity: 999 }],
        }),
      });
      expect(res.status).toBe(400);
    });

    it('rechaza el pedido si algún producto no existe', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          items: [{ productId: 999999999, quantity: 1 }],
        }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe('GET /orders/my-orders', () => {
    it('devuelve el pedido recién creado para su dueño', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders/my-orders`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      const body = await parseJson<OrderResponse[]>(res);

      expect(res.status).toBe(200);
      expect(body.some((order) => order.id === createdOrderId)).toBe(true);
    });
  });

  describe('GET /orders/:id', () => {
    it('devuelve el detalle completo con orderDetails y productos para el dueño', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders/${createdOrderId}`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      const body = await parseJson<OrderResponse>(res);

      expect(res.status).toBe(200);
      expect(body.orderDetails).toHaveLength(2);
      expect(body.orderDetails?.[0].product?.id).toBeDefined();
    });

    it('rechaza con 403 a otro usuario que no es dueño ni admin', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders/${createdOrderId}`, {
        headers: { Authorization: `Bearer ${otherCustomerToken}` },
      });
      expect(res.status).toBe(403);
    });

    it('permite a un admin ver cualquier pedido', async () => {
      const res = await fetch(`${E2E_BASE_URL}/orders/${createdOrderId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      expect(res.status).toBe(200);
    });
  });

  describe('PATCH /orders/:id/status', () => {
    it('rechaza a un customer con 403 (RolesGuard admin-only)', async () => {
      const res = await fetch(
        `${E2E_BASE_URL}/orders/${createdOrderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${customerToken}`,
          },
          body: JSON.stringify({ status: 'confirmed' }),
        },
      );
      expect(res.status).toBe(403);
    });

    it('permite a un admin cambiar el estado a confirmed', async () => {
      const res = await fetch(
        `${E2E_BASE_URL}/orders/${createdOrderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status: 'confirmed' }),
        },
      );
      const body = await parseJson<OrderResponse>(res);

      expect(res.status).toBe(200);
      expect(body.status).toBe('confirmed');
    });

    it('rechaza una transición de estado inválida (confirmed -> pending)', async () => {
      const res = await fetch(
        `${E2E_BASE_URL}/orders/${createdOrderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status: 'pending' }),
        },
      );
      expect(res.status).toBe(400);
    });
  });
});
