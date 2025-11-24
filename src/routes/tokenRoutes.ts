import { Router } from 'express';
import { getTokensCache } from '../services/cacheService';

const router = Router();

router.get('/tokens', async (req, res) => {
  let tokens = (await getTokensCache()) || [];

  const { period, sort, limit = 20, cursor } = req.query;

  // Filtering by time period
  if (period) {
    if (period === '1h') tokens = tokens.filter(t => t.price_1hr_change !== undefined);
  }

  // Sorting
  if (sort === 'volume') tokens.sort((a, b) => b.volume_sol - a.volume_sol);
  else if (sort === 'price') tokens.sort((a, b) => b.price_sol - a.price_sol);

  // Cursor-based pagination
  let start = cursor ? Number(cursor) : 0;
  const paginated = tokens.slice(start, start + Number(limit));
  const nextCursor = start + paginated.length < tokens.length ? start + paginated.length : null;

  res.json({ tokens: paginated, nextCursor });
});

export default router;
