import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { existsSync } from 'fs';

export const FIREBASE_ADMIN = Symbol('FIREBASE_ADMIN');

export const firebaseAdminProvider: Provider = {
  provide: FIREBASE_ADMIN,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const keyPath = config.get<string>('FIREBASE_KEY_PATH') || process.env.FIREBASE_KEY_PATH || 'keys/firebase-service-account.json';
    if (!existsSync(keyPath)) return null;
    if (admin.apps.length) return admin.app();
    return admin.initializeApp({ credential: admin.credential.cert(keyPath) });
  },
};
