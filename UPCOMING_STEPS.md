# 🗓️ Upcoming Steps & Roadmap

This document outlines the recommended path to evolve this project from a basic script into a production-grade trading bot.

## Phase 1: Execution & Core Logic (Immediate Priority)

- [ ] **Implement `executeSwap` Function**
    - [ ] Create a helper to POST the quote to Jupiter's `/swap` endpoint.
    - [ ] Deserialize the returned base64 transaction.
    - [ ] Sign the transaction with the local `Keypair`.
    - [ ] Send and confirm the transaction on-chain.
- [ ] **Error Handling & Retries**
    - [ ] Add try/catch blocks around network requests.
    - [ ] Implement exponential backoff for rate-limited API calls (HTTP 429).
- [ ] **Wallet Security**
    - [ ] **CRITICAL:** Ensure private keys are never logged to the console.
    - [ ] Support loading keys from a file system path (Keypair JSON) instead of just `.env`.

## Phase 2: Strategy Implementation

- [ ] **Price Monitoring Service**
    - [ ] Instead of one-off quotes, implement a polling loop (e.g., check price every 2 seconds).
    - [ ] **Better:** Integrate a WebSocket connection (via RPC or Helius) to listen for account updates for faster reaction times.
- [ ] **Configurable Parameters**
    - [ ] Create a `config.ts` to store strategy settings (e.g., `TAKE_PROFIT_PERCENT`, `STOP_LOSS_PERCENT`, `SLIPPAGE_BPS`).
- [ ] **Token List Management**
    - [ ] Use the Jupiter Token List API to dynamically fetch Mint addresses by symbol (e.g., "BONK", "JUP") instead of hardcoding addresses.

## Phase 3: Performance & Reliability (Production)

- [ ] **RPC Optimization**
    - [ ] Replace the public endpoint with a private RPC (QuickNode/Helius/Triton).
    - [ ] Implement connection pooling or failover if the primary RPC goes down.
- [ ] **Jito Integration (MEV Protection)**
    - [ ] Use Jito bundles to submit transactions. This protects you from being front-run and allows you to pay "tips" for faster inclusion during network congestion.
- [ ] **Logging & Monitoring**
    - [ ] Replace `console.log` with a proper logger (e.g., `winston`).
    - [ ] Save trade history to a local CSV or database (SQLite/PostgreSQL) for PnL analysis.

## Phase 4: Advanced Features

- [ ] **Multi-Wallet Support**
    - [ ] execution logic to handle multiple keypairs for parallel trading or distributing risk.
- [ ] **Telegram/Discord Integration**
    - [ ] Send notifications to your phone when a trade executes or fails.
- [ ] **Dashboard**
    - [ ] A simple local web UI to view active positions and stop/start the bot.

