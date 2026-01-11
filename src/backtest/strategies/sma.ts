import { Strategy, Signal, Position } from '../engine';
import { Candle } from '../fetcher';

export class SimpleMovingAverageStrategy implements Strategy {
  name = 'Simple Moving Average (SMA) Crossover';
  
  private periodShort: number;
  private periodLong: number;

  constructor(short: number = 20, long: number = 50) {
    this.periodShort = short;
    this.periodLong = long;
  }

  onCandle(candle: Candle, position: Position | null): Signal {
    // In a real implementation, we would need access to previous candles to calculate SMA.
    // For this architecture, we might need the engine to pass history or state.
    // However, to keep it simple, we will assume this strategy class maintains its own sliding window of prices.
    // NOTE: This simple version resets state on every run if not handled carefully, 
    // but the engine calls the same instance for the whole loop.
    
    this.history.push(candle.close);
    
    // Maintain only necessary history
    if (this.history.length > this.periodLong) {
      this.history.shift();
    }

    // Not enough data yet
    if (this.history.length < this.periodLong) {
      return { action: 'HOLD' };
    }

    const smaShort = this.calculateSMA(this.periodShort);
    const smaLong = this.calculateSMA(this.periodLong);

    // Logic: 
    // Buy when Short crosses above Long (Gold Cross)
    // Sell when Short crosses below Long (Death Cross)

    // Current State
    const isBullish = smaShort > smaLong;

    if (isBullish && !position) {
      return { action: 'BUY' };
    } else if (!isBullish && position) {
      return { action: 'SELL' };
    }

    return { action: 'HOLD' };
  }

  private history: number[] = [];

  private calculateSMA(period: number): number {
    const slice = this.history.slice(this.history.length - period);
    const sum = slice.reduce((a, b) => a + b, 0);
    return sum / period;
  }
}

