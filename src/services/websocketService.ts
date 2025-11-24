import { Server } from 'socket.io';
import { fetchTokens } from './tokenAggregator';
import { setTokensCache, getTokensCache } from './cacheService';

export function setupWebSocket(io: Server) {
  io.on('connection', socket => {
    console.log('Client connected');

    // Send initial cached tokens
    getTokensCache().then(tokens => {
      if (tokens) socket.emit('tokens', tokens);
    });

    // Periodic update every 5s
    const interval = setInterval(async () => {
      const tokens = await fetchTokens();
      await setTokensCache(tokens);
      socket.emit('tokens', tokens);
    }, 5000);

    socket.on('disconnect', () => {
      clearInterval(interval);
      console.log('Client disconnected');
    });
  });
}
