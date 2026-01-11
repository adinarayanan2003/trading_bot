import { Candle } from './fetcher';

export type ActionType = 'BUY' | 'SELL' | 'HOLD';

export interface Signal {
  action: ActionType;
  metadata?: any;
}

export interface Position {
  entryPrice: number;
  amount: number; // Amount of token held
  entryTime: number;
}

export interface Strategy {
  name: string;
  // Called for every candle. Returns a signal.
  onCandle(candle: Candle, position: Position | null): Signal;
}

export interface Trade {
  type: 'BUY' | 'SELL';
  price: number;
  amount: number;
  time: number;
  value: number; // price * amount
  fee: number;
  pnl?: number; // Only for SELL trades
}

export interface BacktestResult {
  trades: Trade[];
  finalBalance: number;
  totalPnL: number;
  winRate: number;
  maxDrawdown: number;
  tradeCount: number;
}

export class BacktestEngine {
  private initialCapital: number;
  private balance: number; // USD
  private position: Position | null = null;
  private trades: Trade[] = [];
  
  // Simulation parameters
  private feePercent: number = 0.001; // 0.1% (e.g., standard DEX swap fee)
  private slippagePercent: number = 0.001; // 0.1% assumed slippage

  constructor(initialCapital: number = 1000) {
    this.initialCapital = initialCapital;
    this.balance = initialCapital;
  }

  public run(strategy: Strategy, candles: Candle[]): BacktestResult {
    this.reset();
    let maxBalance = this.initialCapital;
    let maxDrawdown = 0;

    for (const candle of candles) {
      const signal = strategy.onCandle(candle, this.position);

      if (signal.action === 'BUY' && !this.position) {
        this.executeBuy(candle);
      } else if (signal.action === 'SELL' && this.position) {
        this.executeSell(candle);
      }
      
      // Drawdown tracking (unrealized)
      const currentEquity = this.calculateEquity(candle.close);
      if (currentEquity > maxBalance) {
        maxBalance = currentEquity;
      }
      const drawdown = (maxBalance - currentEquity) / maxBalance;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }

    // Force sell at end to realize final PnL
    if (this.position) {
      this.executeSell(candles[candles.length - 1]);
    }

    return this.generateReport(maxDrawdown);
  }

  private reset() {
    this.balance = this.initialCapital;
    this.position = null;
    this.trades = [];
  }

  private executeBuy(candle: Candle) {
    // Buy with all available balance
    const cost = this.balance;
    const priceWithSlippage = candle.close * (1 + this.slippagePercent);
    const fee = cost * this.feePercent;
    const effectiveCost = cost - fee;
    
    if (effectiveCost <= 0) return;

    const amount = effectiveCost / priceWithSlippage;

    this.position = {
      entryPrice: priceWithSlippage,
      amount: amount,
      entryTime: candle.time
    };

    this.balance = 0; // All in

    this.trades.push({
      type: 'BUY',
      price: priceWithSlippage,
      amount: amount,
      time: candle.time,
      value: cost,
      fee: fee
    });
  }

  private executeSell(candle: Candle) {
    if (!this.position) return;

    const priceWithSlippage = candle.close * (1 - this.slippagePercent);
    const grossValue = this.position.amount * priceWithSlippage;
    const fee = grossValue * this.feePercent;
    const netValue = grossValue - fee;

    // Calculate PnL for this specific trade cycle
    // Buy Value was: this.position.amount * this.position.entryPrice
    // But we need to account for the initial fee. 
    // Simplified: PnL = Net Sale Value - Cost Basis of that trade
    // Cost basis = Trade Value at Buy
    
    const previousBuy = this.trades[this.trades.length - 1]; // Assuming alternating buy/sell
    const pnl = netValue - previousBuy.value;

    this.balance = netValue;
    this.position = null;

    this.trades.push({
      type: 'SELL',
      price: priceWithSlippage,
      amount: previousBuy.amount,
      time: candle.time,
      value: netValue,
      fee: fee,
      pnl: pnl
    });
  }

  private calculateEquity(currentPrice: number): number {
    if (this.position) {
      return this.position.amount * currentPrice;
    }
    return this.balance;
  }

  private generateReport(maxDrawdown: number): BacktestResult {
    const wins = this.trades.filter(t => t.type === 'SELL' && (t.pnl || 0) > 0).length;
    const sells = this.trades.filter(t => t.type === 'SELL').length;
    const winRate = sells > 0 ? (wins / sells) * 100 : 0;
    const totalPnL = this.balance - this.initialCapital;

    return {
      trades: this.trades,
      finalBalance: this.balance,
      totalPnL: totalPnL,
      winRate: winRate,
      maxDrawdown: maxDrawdown * 100, // as percentage
      tradeCount: sells
    };
  }
}

