import axios from 'axios';

export const dexscreenerClient = axios.create({
  baseURL: 'https://api.dexscreener.com/latest/dex',
  timeout: 5000
});

export const jupiterClient = axios.create({
  baseURL: 'https://lite-api.jup.ag/tokens/v2',
  timeout: 5000
});

// Retry wrapper with exponential backoff
export async function fetchWithRetry(url: string, retries = 3, delay = 500) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await axios.get(url);
      return res.data;
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, delay * Math.pow(2, i)));
    }
  }
}
