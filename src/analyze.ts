import { BacktestEngine } from './backtest/engine';
import { getHistoricalData } from './backtest/fetcher';
import { SimpleMovingAverageStrategy } from './backtest/strategies/sma';
import { ChopDipStrategy } from './backtest/strategies/chop';

async function main() {
  const args = process.argv.slice(2);
  const symbol = args[0] || 'SOL'; 
  const strategyName = args[1] || 'chop'; // Default to chop strategy

  console.log(`\n📊 Backtesting Analyzer for ${symbol}`);
  console.log('==========================================');

  // 1. Get Data (30 days default)
  const candles = await getHistoricalData(symbol, 30);
  console.log(`✅ Loaded ${candles.length} candles.`);

  // 2. Initialize Strategy
  let strategy;
  if (strategyName === 'sma') {
      strategy = new SimpleMovingAverageStrategy(20, 50);
  } else {
      strategy = new ChopDipStrategy();
  }
  
  console.log(`🤖 Strategy: ${strategy.name}`);

  // 3. Run Backtest
  const engine = new BacktestEngine(1000); 
  const result = engine.run(strategy, candles);

  // 4. Report
  console.log('\n📈 Performance Report');
  console.log('------------------------------------------');
  console.log(`Initial Capital: $1000.00`);
  console.log(`Final Balance:   $${result.finalBalance.toFixed(2)}`);
  console.log(`Total PnL:       $${result.totalPnL.toFixed(2)} (${(result.totalPnL/1000 * 100).toFixed(2)}%)`);
  console.log(`Total Trades:    ${result.tradeCount}`);
  console.log(`Win Rate:        ${result.winRate.toFixed(2)}%`);
  console.log(`Max Drawdown:    ${result.maxDrawdown.toFixed(2)}%`);
  console.log('------------------------------------------');

  if (result.trades.length > 0) {
    console.log('\nLast 5 Trades:');
    result.trades.slice(-5).forEach(t => {
        const date = new Date(t.time).toISOString();
        const pnlStr = t.type === 'SELL' ? `(PnL: $${t.pnl?.toFixed(2)})` : '';
        console.log(`[${date}] ${t.type} @ $${t.price.toFixed(2)} ${pnlStr}`);
    });
  }
}

main();

