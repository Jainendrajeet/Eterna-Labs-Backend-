import { Token } from '../types';
import { fetchWithRetry, dexscreenerClient, jupiterClient } from '../config/apiClients';

export async function fetchTokens(): Promise<Token[]> {
  const tokens: Token[] = [];

  // DexScreener sample fetch
  const dexData: any = await fetchWithRetry('https://api.dexscreener.com/latest/dex/tokens');
  dexData?.pairs?.forEach((pair: any) => {
    tokens.push({
      token_address: pair.tokenAddress,
      token_name: pair.tokenName,
      token_ticker: pair.tokenSymbol,
      price_sol: pair.priceUSD,
      market_cap_sol: pair.marketCap,
      volume_sol: pair.volume24h,
      liquidity_sol: pair.liquidity,
      transaction_count: pair.txCount,
      price_1hr_change: pair.priceChange1h,
      protocol: pair.dexName,
      source: 'DexScreener'
    });
  });

  // Jupiter sample fetch
  const jupData: any = await fetchWithRetry('https://lite-api.jup.ag/tokens/v2/search?query=SOL');
  jupData.tokens?.forEach((token: any) => {
    tokens.push({
      token_address: token.address,
      token_name: token.name,
      token_ticker: token.symbol,
      price_sol: token.priceUSD,
      market_cap_sol: token.marketCap,
      volume_sol: token.volumeUSD,
      liquidity_sol: token.liquidity,
      transaction_count: token.txCount || 0,
      price_1hr_change: token.priceChange1h || 0,
      protocol: token.protocol || 'Jupiter',
      source: 'Jupiter'
    });
  });

  // Merge duplicates intelligently
  const merged = mergeDuplicateTokens(tokens);
  return merged;
}

function mergeDuplicateTokens(tokens: Token[]): Token[] {
  const map = new Map<string, Token>();
  tokens.forEach(token => {
    if (map.has(token.token_address)) {
      const existing = map.get(token.token_address)!;
      // Merge logic: average price, sum volume, etc.
      existing.price_sol = (existing.price_sol + token.price_sol) / 2;
      existing.volume_sol += token.volume_sol;
      existing.transaction_count += token.transaction_count;
    } else {
      map.set(token.token_address, token);
    }
  });
  return Array.from(map.values());
}
