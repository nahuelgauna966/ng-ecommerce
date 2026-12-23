import type { QueryRunner } from 'typeorm';
import { AddGuestOrderContactAndShipping1793200000000 } from '../migrations/1793200000000-AddGuestOrderContactAndShipping';

describe('AddGuestOrderContactAndShipping1793200000000', () => {
  it('adds nullable guest contact and shipping snapshots', async () => {
    const query = jest.fn().mockResolvedValue(undefined);
    const migration = new AddGuestOrderContactAndShipping1793200000000();

    await migration.up({ query } as unknown as QueryRunner);

    expect(query).toHaveBeenCalledTimes(11);
    expect(query).toHaveBeenCalledWith(
      'ALTER TABLE "orders" ADD "guestDniCuit" character varying(11)',
    );
    expect(query).toHaveBeenCalledWith(
      'ALTER TABLE "orders" ADD "shippingPostalCode" character varying(12)',
    );
    for (const [sql] of query.mock.calls) {
      if (String(sql).startsWith('ALTER TABLE')) {
        expect(sql).not.toContain('NOT NULL');
      }
    }
  });

  it('removes the added columns in reverse order', async () => {
    const query = jest.fn().mockResolvedValue(undefined);
    const migration = new AddGuestOrderContactAndShipping1793200000000();

    await migration.down({ query } as unknown as QueryRunner);

    expect(query.mock.calls.map(([sql]) => String(sql))).toEqual([
      'ALTER TABLE "orders" DROP COLUMN "shippingReference"',
      'ALTER TABLE "orders" DROP COLUMN "shippingUnit"',
      'ALTER TABLE "orders" DROP COLUMN "shippingPostalCode"',
      'ALTER TABLE "orders" DROP COLUMN "shippingProvince"',
      'ALTER TABLE "orders" DROP COLUMN "shippingCity"',
      'ALTER TABLE "orders" DROP COLUMN "shippingStreetNumber"',
      'ALTER TABLE "orders" DROP COLUMN "shippingStreet"',
      'ALTER TABLE "orders" DROP COLUMN "guestDniCuit"',
      'ALTER TABLE "orders" DROP COLUMN "guestPhone"',
      'ALTER TABLE "orders" DROP COLUMN "guestEmail"',
      'ALTER TABLE "orders" DROP COLUMN "guestName"',
    ]);
  });
});
