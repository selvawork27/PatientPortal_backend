import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPatientHmsProfile1719140000001 implements MigrationInterface {
  name = 'AddPatientHmsProfile1719140000001';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE portal_patients ADD COLUMN IF NOT EXISTS hms_profile_json jsonb');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE portal_patients DROP COLUMN IF EXISTS hms_profile_json');
  }
}
