import { Strategy, Signal, Position } from '../engine';
import { Candle } from '../fetcher';

export class ChopDipStrategy implements Strategy {
  name = 'High Volatility + RSI Oversold Buy';
  
  private lookbackPeriod: number = 24; 
  private chopThreshold: number = 0.15; // Lowered to 15%
  private stopLossPct: number = 0.35; 
  private takeProfitPct: number = 0.20; 
  private rsiPeriod: number = 14;
  private rsiThreshold: number = 40; // Raised to 40 (less oversold needed)

  constructor() {}

  onCandle(candle: Candle, position: Position | null): Signal {
    // 1. Manage Active Position (TP/SL)
    if (position) {
      const priceChange = (candle.close - position.entryPrice) / position.entryPrice;

      if (priceChange <= -this.stopLossPct) {
        return { action: 'SELL', metadata: { reason: 'SL' } };
      }

      if (priceChange >= this.takeProfitPct) {
        return { action: 'SELL', metadata: { reason: 'TP' } };
      }

      return { action: 'HOLD' };
    }

    // Maintain history for Chop and RSI
    this.history.push(candle);
    // Keep enough data for RSI (need 14 + some buffer) and Chop (24)
    const maxNeeded = Math.max(this.lookbackPeriod, this.rsiPeriod + 1);
    if (this.history.length > maxNeeded + 50) {
      this.history.shift();
    }

    if (this.history.length < this.lookbackPeriod) return { action: 'HOLD' };

    // 2. Check Chop (Volatility)
    // Using simple High-Low range over last 24h
    const last24h = this.history.slice(-this.lookbackPeriod);
    let minLow = Infinity;
    let maxHigh = -Infinity;
    
    for (const c of last24h) {
        if (c.low < minLow) minLow = c.low;
        if (c.high > maxHigh) maxHigh = c.high;
    }

    const volatility = (maxHigh - minLow) / minLow;

    // 3. Check RSI
    const currentRsi = this.calculateRSI();

    // 4. Entry Logic
    // Volatility MUST be high (>30%) AND RSI MUST be low (<30)
    // This effectively means "Buy the crash"
    
    if (volatility > this.chopThreshold && currentRsi < this.rsiThreshold) {
       return { action: 'BUY', metadata: { volatility, rsi: currentRsi } };
    }

    return { action: 'HOLD' };
  }

  private history: Candle[] = [];

  private calculateRSI(): number {
    if (this.history.length < this.rsiPeriod + 1) return 50;

    let gains = 0;
    let losses = 0;

    // Simple RSI calculation over last N periods
    const slice = this.history.slice(-(this.rsiPeriod + 1));

    for (let i = 1; i < slice.length; i++) {
        const change = slice[i].close - slice[i - 1].close;
        if (change > 0) gains += change;
        else losses -= change;
    }

    if (losses === 0) return 100;

    const avgGain = gains / this.rsiPeriod;
    const avgLoss = losses / this.rsiPeriod;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  }
}

