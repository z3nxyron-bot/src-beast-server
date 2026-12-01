import { Redis } from '@upstash/redis';
export const redis = Redis.fromEnv();
export const keyId = (hash) => `srcbeast:key:${hash}`;
export const keyIndex = 'srcbeast:key:index';
