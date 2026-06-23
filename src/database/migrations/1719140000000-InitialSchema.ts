import { readFileSync } from 'fs';
import { join } from 'path';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1719140000000 implements MigrationInterface {
  name = 'InitialSchema1719140000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    const sql = readFileSync(join(process.cwd(), 'database/migrations/001_initial_schema.sql'), 'utf8');
    await queryRunner.query(sql);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS portal_audit_log CASCADE;
      DROP TABLE IF EXISTS portal_med_reminders CASCADE;
      DROP TABLE IF EXISTS portal_vitals CASCADE;
      DROP TABLE IF EXISTS portal_payments CASCADE;
      DROP TABLE IF EXISTS portal_documents CASCADE;
      DROP TABLE IF EXISTS portal_consents CASCADE;
      DROP TABLE IF EXISTS portal_messages CASCADE;
      DROP TABLE IF EXISTS portal_message_threads CASCADE;
      DROP TABLE IF EXISTS portal_notification_prefs CASCADE;
      DROP TABLE IF EXISTS portal_notifications CASCADE;
      DROP TABLE IF EXISTS portal_appointments CASCADE;
      DROP TABLE IF EXISTS portal_dependents CASCADE;
      DROP TABLE IF EXISTS portal_otps CASCADE;
      DROP TABLE IF EXISTS portal_sessions CASCADE;
      DROP TABLE IF EXISTS portal_patients CASCADE;
      DROP TABLE IF EXISTS portal_tenants CASCADE;
      DROP TYPE IF EXISTS audit_action CASCADE;
      DROP TYPE IF EXISTS payment_status CASCADE;
      DROP TYPE IF EXISTS document_type CASCADE;
      DROP TYPE IF EXISTS message_sender_type CASCADE;
      DROP TYPE IF EXISTS message_thread_status CASCADE;
      DROP TYPE IF EXISTS notification_status CASCADE;
      DROP TYPE IF EXISTS notification_channel CASCADE;
      DROP TYPE IF EXISTS appointment_status CASCADE;
    `);
  }
}
