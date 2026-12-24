import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../order.entity';

export class GuestOrderConfirmationDto {
  @ApiProperty({
    example: '1234',
    description: 'Número de pedido para consultas.',
  })
  orderNumber: string;

  @ApiProperty({ enum: OrderStatus, example: OrderStatus.PENDING })
  status: OrderStatus;

  @ApiProperty({
    example:
      'Pedido recibido. El equipo de NG Gaming confirmará disponibilidad y envío.',
  })
  message: string;
}
