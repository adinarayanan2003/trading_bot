import fetch from 'cross-fetch';
import fs from 'fs';
import path from 'path';

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const DATA_DIR = path.join(__dirname, '../../data_cache');

// Ensure data cache directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Map common symbols to CoinGecko IDs
const SYMBOL_MAP: Record<string, string> = {
  'SOL': 'solana',
  'BTC': 'bitcoin',
  'ETH': 'ethereum',
  'BONK': 'bonk',
  'JUP': 'jupiter-exchange-solana'
};

export async function getHistoricalData(symbol: string, days: number = 7): Promise<Candle[]> {
  const coingeckoId = SYMBOL_MAP[symbol.toUpperCase()] || symbol.toLowerCase();
  const cacheFile = path.join(DATA_DIR, `${symbol}_${days}d_real.json`);
  
  // 1. Check Cache
  if (fs.existsSync(cacheFile)) {
    console.log(`✅ Using cached data for ${symbol} from ${cacheFile}`);
    const raw = fs.readFileSync(cacheFile, 'utf-8');
    return JSON.parse(raw);
  }

  console.log(`🌍 Fetching real data for ${symbol} (${coingeckoId}) from CoinGecko...`);
  
  // 2. Fetch from CoinGecko
  // vs_currency=usd, days=N
  // Note: CoinGecko auto-adjusts granularity:
  // 1 day = 5-min intervals
  // 2-90 days = hourly intervals
  // >90 days = daily intervals
  // For backtesting, we prefer minute data, but for free API without keys, this is the best start.
  
  const url = `https://api.coingecko.com/api/v3/coins/${coingeckoId}/market_chart?vs_currency=usd&days=${days}`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`CoinGecko API Error: ${response.statusText}`);
    }
    const data = await response.json();
    
    // CoinGecko returns [timestamp, price] arrays. It does NOT provide OHLC candles in this free endpoint.
    // It only provides Price, Market Cap, and Total Volumes.
    // To simulate OHLC candles from Price-only data, we will approximate:
    // Open = Previous Close
    // Close = Current Price
    // High = Max(Open, Close) (Approximation)
    // Low = Min(Open, Close) (Approximation)
    // This is NOT perfect, but allows for basic trend strategy testing.
    
    const prices: [number, number][] = data.prices;
    const volumes: [number, number][] = data.total_volumes;
    
    const candles: Candle[] = [];
    
    for (let i = 1; i < prices.length; i++) {
        const timestamp = prices[i][0];
        const price = prices[i][1];
        const prevPrice = prices[i-1][1];
        const volume = volumes[i] ? volumes[i][1] : 0;
        
        // Approximation since we don't have real OHLC from this specific endpoint
        const open = prevPrice;
        const close = price;
        // Add some tiny simulated volatility for High/Low to make it realistic for limit orders
        // (Real candles have wicks, line charts don't)
        const volatility = Math.abs(open - close) * 0.1; 
        const high = Math.max(open, close) + volatility;
        const low = Math.min(open, close) - volatility;
        
        candles.push({
            time: timestamp,
            open,
            high,
            low,
            close,
            volume
        });
    }

    // 3. Save Cache
    fs.writeFileSync(cacheFile, JSON.stringify(candles, null, 2));
    console.log(`✅ Saved ${candles.length} data points to cache.`);
    
    return candles;

  } catch (error) {
      console.error("❌ Failed to fetch data:", error);
      // Fallback to empty or mock if needed, but for now let's fail loud so user knows.
      throw error;
  }
}
