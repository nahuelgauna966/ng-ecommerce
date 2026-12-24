import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { OrderDetail } from '../order-details/order-detail.entity';
import { OrderDetailsService } from '../order-details/order-details.service';
import { Product } from '../products/product.entity';
import { Stock } from '../stock/stock.entity';
import { UserRole } from '../users/user.entity';
import { JwtPayload } from '../auth/auth.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { CreateGuestOrderDto } from './dto/create-guest-order.dto';
import { GuestOrderConfirmationDto } from './dto/guest-order-confirmation.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { AdminOrdersQueryDto } from './dto/admin-orders-query.dto';

export interface PaginatedAdminOrders {
  data: Order[];
  total: number;
  page: number;
  limit: number;
  todayOrders: number;
  todayRevenue: number;
}

@Injectable()
export class OrdersService {
  /**
   * Transiciones de estado permitidas. 'delivered' y 'cancelled' son
   * terminales: una vez ahí, el pedido no puede volver a cambiar de estado.
   */
  private static readonly ALLOWED_TRANSITIONS: Record<
    OrderStatus,
    OrderStatus[]
  > = {
    [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
    [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED],
    [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
    [OrderStatus.DELIVERED]: [],
    [OrderStatus.CANCELLED]: [],
  };

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly orderDetailsService: OrderDetailsService,
  ) {}

  /**
   * Crea un pedido de forma atómica: valida existencia y stock de cada
   * producto, calcula el total, descuenta stock y genera los OrderDetail.
   * Todo dentro de una transacción para evitar inconsistencias si algo falla
   * a mitad de camino.
   */
  async create(userId: number, dto: CreateOrderDto): Promise<Order> {
    const orderId = await this.createOrderTransaction(userId, dto);
    return this.getOrderOrFail(orderId);
  }

  async createGuest(
    dto: CreateGuestOrderDto,
  ): Promise<GuestOrderConfirmationDto> {
    const orderId = await this.dataSource.transaction(async (manager) => {
      const savedOrderId = await this.createOrder(manager, null, dto, {
        guestName: dto.customer.name.trim(),
        guestEmail: dto.customer.email.trim().toLowerCase(),
        guestPhone: dto.customer.phone.trim(),
        guestDniCuit: dto.customer.dniCuit,
        shippingStreet: dto.shippingAddress.street.trim(),
        shippingStreetNumber: dto.shippingAddress.streetNumber.trim(),
        shippingCity: dto.shippingAddress.city.trim(),
        shippingProvince: dto.shippingAddress.province.trim(),
        shippingPostalCode: dto.shippingAddress.postalCode.trim().toUpperCase(),
        shippingUnit: dto.shippingAddress.unit?.trim() || null,
        shippingReference: dto.shippingAddress.reference?.trim() || null,
      });
      return savedOrderId;
    });

    return {
      orderNumber: String(orderId),
      status: OrderStatus.PENDING,
      message:
        'Pedido recibido. El equipo de NG Gaming confirmará disponibilidad y envío.',
    };
  }

  private createOrderTransaction(
    userId: number,
    dto: CreateOrderDto,
  ): Promise<number> {
    return this.dataSource.transaction((manager) =>
      this.createOrder(manager, userId, dto),
    );
  }

  private async createOrder(
    manager: EntityManager,
    userId: number | null,
    dto: CreateOrderDto,
    guestSnapshot: Partial<Order> = {},
  ): Promise<number> {
    const productRepository = manager.getRepository(Product);
    const stockRepository = manager.getRepository(Stock);
    const orderRepository = manager.getRepository(Order);
    const orderDetailRepository = manager.getRepository(OrderDetail);

    // Suma las cantidades pedidas por producto, por si el mismo producto
    // aparece en más de un item del pedido.
    const requestedQuantityByProduct = new Map<number, number>();
    for (const item of dto.items) {
      requestedQuantityByProduct.set(
        item.productId,
        (requestedQuantityByProduct.get(item.productId) ?? 0) + item.quantity,
      );
    }

    const productsById = new Map<number, Product>();
    for (const productId of [...requestedQuantityByProduct.keys()].sort(
      (a, b) => a - b,
    )) {
      const product = await productRepository.findOne({
        where: { id: productId },
        relations: { stock: true },
      });
      if (!product) {
        throw new NotFoundException(
          `Producto con id ${productId} no encontrado`,
        );
      }

      if (!product.stock) {
        throw new BadRequestException(
          `Stock insuficiente para el producto "${product.name}"`,
        );
      }

      const requestedQuantity = requestedQuantityByProduct.get(productId)!;
      const stockUpdate = await stockRepository
        .createQueryBuilder()
        .update(Stock)
        .set({ quantity: () => '"quantity" - :requestedQuantity' })
        .where('"id" = :stockId AND "quantity" >= :requestedQuantity', {
          stockId: product.stock.id,
          requestedQuantity,
        })
        .execute();
      if (stockUpdate.affected !== 1) {
        throw new BadRequestException(
          `Stock insuficiente para el producto "${product.name}"`,
        );
      }

      product.stock.quantity -= requestedQuantity;
      productsById.set(productId, product);
    }

    let total = 0;
    for (const item of dto.items) {
      const product = productsById.get(item.productId)!;
      total += Number(product.price) * item.quantity;
    }

    const order = orderRepository.create({
      status: OrderStatus.PENDING,
      total,
      user: userId === null ? null : { id: userId },
      ...guestSnapshot,
    });
    const savedOrder = await orderRepository.save(order);

    for (const item of dto.items) {
      const product = productsById.get(item.productId)!;
      const orderDetail = orderDetailRepository.create({
        order: savedOrder,
        product,
        quantity: item.quantity,
        unitPrice: product.price,
      });
      await orderDetailRepository.save(orderDetail);
    }

    return savedOrder.id;
  }

  private async getOrderOrFail(id: number): Promise<Order> {
    const order = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.payment', 'payment')
      .addSelect('order.guestDniCuit')
      .where('order.id = :id', { id })
      .getOne();
    if (!order) {
      throw new NotFoundException(`Pedido con id ${id} no encontrado`);
    }
    order.orderDetails = await this.orderDetailsService.findByOrder(id);
    return order;
  }

  /**
   * Pedidos del usuario autenticado, con sus orderDetails y productos,
   * ordenados por fecha de creación descendente (más recientes primero).
   */
  findByUser(userId: number): Promise<Order[]> {
    return this.orderRepository.find({
      where: { user: { id: userId } },
      relations: { orderDetails: { product: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findAllForAdmin(
    query: AdminOrdersQueryDto,
  ): Promise<PaginatedAdminOrders> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const builder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.payment', 'payment')
      .addSelect('order.guestDniCuit')
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (query.status) {
      builder.andWhere('order.status = :status', { status: query.status });
    }
    if (query.from) {
      builder.andWhere('order.createdAt >= :from', { from: query.from });
    }
    if (query.to) {
      builder.andWhere('order.createdAt < :to', {
        to: new Date(new Date(query.to).getTime() + 24 * 60 * 60 * 1000),
      });
    }
    if (query.search?.trim()) {
      const search = query.search.trim();
      const orderId = Number(search);
      if (Number.isInteger(orderId) && orderId > 0) {
        builder.andWhere(
          '(order.id = :orderId OR LOWER(user.email) LIKE LOWER(:search) OR LOWER(order.guestEmail) LIKE LOWER(:search))',
          {
            orderId,
            search: `%${search}%`,
          },
        );
      } else {
        builder.andWhere(
          '(LOWER(user.email) LIKE LOWER(:search) OR LOWER(order.guestEmail) LIKE LOWER(:search))',
          {
            search: `%${search}%`,
          },
        );
      }
    }

    const [data, total] = await builder.getManyAndCount();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const metrics = await this.orderRepository
      .createQueryBuilder('order')
      .select('COUNT(order.id)', 'todayOrders')
      .addSelect('COALESCE(SUM(order.total), 0)', 'todayRevenue')
      .where('order.createdAt >= :startOfToday', { startOfToday })
      .andWhere('order.status != :cancelled', {
        cancelled: OrderStatus.CANCELLED,
      })
      .getRawOne<{ todayOrders: string; todayRevenue: string }>();

    return {
      data,
      total,
      page,
      limit,
      todayOrders: Number(metrics?.todayOrders ?? 0),
      todayRevenue: Number(metrics?.todayRevenue ?? 0),
    };
  }

  /**
   * Detalle completo de un pedido. El dueño del pedido puede verlo; un admin
   * puede ver cualquiera. Los datos del usuario (nombre, email) solo se
   * incluyen en la respuesta si quien pregunta es admin.
   */
  async findOne(id: number, currentUser: JwtPayload): Promise<Order> {
    const order = await this.getOrderOrFail(id);

    const isAdmin = (currentUser.role as UserRole) === UserRole.ADMIN;
    const isOwner = order.user?.id === currentUser.sub;
    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('No tenés permiso para ver este pedido');
    }

    if (!isAdmin) {
      delete (order as { user?: unknown }).user;
    }

    return order;
  }

  /**
   * Cambia el estado de un pedido (solo admin, validado por RolesGuard en el
   * controller). Rechaza transiciones que no tengan sentido en el ciclo de
   * vida del pedido (ej: 'delivered' -> 'pending').
   */
  async updateStatus(id: number, dto: UpdateOrderStatusDto): Promise<Order> {
    await this.dataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const order = await orderRepository.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException(`Pedido con id ${id} no encontrado`);
      }

      const allowedNextStatuses =
        OrdersService.ALLOWED_TRANSITIONS[order.status];
      if (!allowedNextStatuses.includes(dto.status)) {
        throw new BadRequestException(
          `No se puede pasar el pedido de '${order.status}' a '${dto.status}'`,
        );
      }

      if (dto.status === OrderStatus.CANCELLED) {
        const details = await manager.getRepository(OrderDetail).find({
          where: { order: { id } },
          relations: { product: { stock: true } },
        });
        const quantityByStockId = new Map<number, number>();
        for (const detail of details) {
          const stock = detail.product?.stock;
          if (stock) {
            quantityByStockId.set(
              stock.id,
              (quantityByStockId.get(stock.id) ?? 0) + detail.quantity,
            );
          }
        }
        for (const [stockId, quantity] of quantityByStockId) {
          await manager
            .getRepository(Stock)
            .increment({ id: stockId }, 'quantity', quantity);
        }
      }

      order.status = dto.status;
      await orderRepository.save(order);
    });

    return this.getOrderOrFail(id);
  }
}
