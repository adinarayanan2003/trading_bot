# Solana Trading Bot (TypeScript + Jupiter)

This project is a high-performance algorithmic trading bot built for the Solana blockchain. It leverages the **Jupiter Aggregator API (v6)** to ensure the best pricing and routing for swaps, abstracting away the complexity of integrating with individual DEXs (Raydium, Orca, Whirlpool, etc.).

Designed for traders who want to implement custom strategies (arbitrage, DCA, signal-based trading) without reinventing the wheel on liquidity routing.

## 🚀 Features

- **Jupiter Aggregator v6 Integration**: Automatically finds the best route across all Solana liquidity.
- **TypeScript**: Strictly typed codebase for reliability and ease of refactoring.
- **Modular Design**: Separation of concerns between quote fetching, strategy logic, and execution.
- **Zero-Config Setup**: Ready-to-use boilerplate with essential dependencies (`@solana/web3.js`, `cross-fetch`, `dotenv`).

## 🛠 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- A **Solana Wallet** (Private Key) with some SOL for transaction fees.
- (Optional) A private **RPC URL** (Helius, QuickNode, Triton) for faster execution and higher rate limits.

## 📦 Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd trading_bot
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup:**
    Create a `.env` file from the example:
    ```bash
    cp env.example .env
    ```
    
    Edit `.env` and add your details:
    ```env
    PRIVATE_KEY=your_base58_encoded_private_key
    RPC_URL=https://api.mainnet-beta.solana.com
    ```
    *Security Note: Never commit your `.env` file to version control. It is already added to `.gitignore`.*

## 🏃‍♂️ Usage

### 1. Test Connectivity & Quotes
Run the bot to verify it can fetch quotes from Jupiter and connect to the Solana network.
```bash
npx ts-node src/index.ts
```
*Expected Output:* You should see a log confirming the connection and a JSON object containing a quote for swapping 0.1 SOL to USDC.

### 2. Implementing a Strategy
The current entry point (`src/index.ts`) is a scaffold. To build your bot:
1.  Open `src/index.ts`.
2.  Replace the single `getQuote` call with a loop or websocket subscription.
3.  Add your logic: `if (price < target) { executeSwap(...) }`.

## 📁 Project Structure

```
├── src
│   ├── index.ts        # Main entry point: Quote fetching and execution logic
├── .env                # Secrets and configuration (not committed)
├── .gitignore          # Ignored files
├── package.json        # Dependencies and scripts
├── tsconfig.json       # TypeScript configuration
└── README.md           # This file
```

## ⚠️ Disclaimer

Trading cryptocurrencies involves significant risk. This software is provided "as is" without warranty of any kind. **Use at your own risk.** Always test with small amounts (or on Devnet) before deploying significant capital.
