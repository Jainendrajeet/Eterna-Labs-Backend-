import { redis } from '../config/redis';
import { Token } from '../types';

const TTL = 30; // seconds

export async function setTokensCache(tokens: Token[]) {
  await redis.set('tokens', JSON.stringify(tokens), 'EX', TTL);
}

export async function getTokensCache(): Promise<Token[] | null> {
  const data = await redis.get('tokens');
  return data ? JSON.parse(data) : null;
}
