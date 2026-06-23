import { registerAs } from '@nestjs/config';
import { generateKeyPairSync } from 'crypto';

const devKeys = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

function decodePem(value?: string) {
  if (!value) return undefined;
  const normalized = value.includes('BEGIN') ? value : Buffer.from(value, 'base64').toString('utf8');
  return normalized.replace(/\\n/g, '\n');
}

export default registerAs('jwt', () => ({
  privateKey: decodePem(process.env.JWT_PRIVATE_KEY) || devKeys.privateKey,
  publicKey: decodePem(process.env.JWT_PUBLIC_KEY) || devKeys.publicKey,
  accessTtl: Number(process.env.JWT_ACCESS_TTL || 900),
  refreshTtl: Number(process.env.JWT_REFRESH_TTL || 2592000),
}));
