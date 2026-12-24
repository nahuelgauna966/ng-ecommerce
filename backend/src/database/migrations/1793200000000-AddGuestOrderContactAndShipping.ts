import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddGuestOrderContactAndShipping1793200000000 implements MigrationInterface {
  name = 'AddGuestOrderContactAndShipping1793200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "guestName" character varying(120)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "guestEmail" character varying(254)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "guestPhone" character varying(30)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "guestDniCuit" character varying(11)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "shippingStreet" character varying(150)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "shippingStreetNumber" character varying(20)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "shippingCity" character varying(100)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "shippingProvince" character varying(100)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "shippingPostalCode" character varying(12)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "shippingUnit" character varying(50)',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" ADD "shippingReference" character varying(300)',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "orders" DROP COLUMN "shippingReference"',
    );
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "shippingUnit"');
    await queryRunner.query(
      'ALTER TABLE "orders" DROP COLUMN "shippingPostalCode"',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" DROP COLUMN "shippingProvince"',
    );
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "shippingCity"');
    await queryRunner.query(
      'ALTER TABLE "orders" DROP COLUMN "shippingStreetNumber"',
    );
    await queryRunner.query(
      'ALTER TABLE "orders" DROP COLUMN "shippingStreet"',
    );
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "guestDniCuit"');
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "guestPhone"');
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "guestEmail"');
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "guestName"');
  }
}
