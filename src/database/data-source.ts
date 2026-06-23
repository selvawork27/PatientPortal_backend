import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { portalEntities } from '../entities';
import { InitialSchema1719140000000 } from './migrations/1719140000000-InitialSchema';
import { AddPatientHmsProfile1719140000001 } from './migrations/1719140000001-AddPatientHmsProfile';
import { AddTenantHmsTenantId1719140000002 } from './migrations/1719140000002-AddTenantHmsTenantId';

config({ quiet: true });

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'innocare_portal',
  entities: portalEntities,
  migrations: [InitialSchema1719140000000, AddPatientHmsProfile1719140000001, AddTenantHmsTenantId1719140000002],
  synchronize: false,
  migrationsTableName: 'typeorm_migrations',
});
