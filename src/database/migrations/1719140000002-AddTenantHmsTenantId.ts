import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTenantHmsTenantId1719140000002 implements MigrationInterface {
  name = 'AddTenantHmsTenantId1719140000002';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE portal_tenants ADD COLUMN IF NOT EXISTS hms_tenant_id varchar`);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_portal_tenants_hms_tenant_id
      ON portal_tenants(hms_tenant_id)
      WHERE hms_tenant_id IS NOT NULL
    `);
  }
  
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_portal_tenants_hms_tenant_id`);
    await queryRunner.query(`ALTER TABLE portal_tenants DROP COLUMN IF EXISTS hms_tenant_id`);
  }
}
