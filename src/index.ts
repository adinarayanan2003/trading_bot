import { Connection, Keypair, VersionedTransaction } from '@solana/web3.js';
import fetch from 'cross-fetch';
import bs58 from 'bs58';
import dotenv from 'dotenv';

dotenv.config();

// Configuration
const RPC_URL = process.env.RPC_URL || 'https://api.mainnet-beta.solana.com';
const JUPITER_QUOTE_API = 'https://quote-api.jup.ag/v6/quote';
const JUPITER_SWAP_API = 'https://quote-api.jup.ag/v6/swap';

// Token Addresses (Constants)
const SOL_MINT = 'So11111111111111111111111111111111111111112';
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

const connection = new Connection(RPC_URL);

/**
 * Helper to get a quote from Jupiter
 */
async function getQuote(inputMint: string, outputMint: string, amount: number) {
  const url = `${JUPITER_QUOTE_API}?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=50`;
  try {
    const response = await fetch(url);
    const quote = await response.json();
    return quote;
  } catch (error) {
    console.error('Error fetching quote:', error);
  }
}

/**
 * Main execution function
 */
async function main() {
  console.log('🤖 Solana Trading Bot Initialized');
  console.log(`📡 Connected to: ${RPC_URL}`);

  // Example: Get a quote for swapping 0.1 SOL to USDC
  // 1 SOL = 1,000,000,000 Lamports
  const amountToSwap = 100000000; // 0.1 SOL
  
  console.log(`\n🔍 Getting quote for ${amountToSwap / 1e9} SOL -> USDC...`);
  
  const quote = await getQuote(SOL_MINT, USDC_MINT, amountToSwap);

  if (quote && quote.outAmount) {
    console.log(`✅ Quote received:`);
    console.log(`   Input: ${quote.inAmount / 1e9} SOL`);
    console.log(`   Output: ${quote.outAmount / 1e6} USDC`); // USDC has 6 decimals
    console.log(`   Price Impact: ${quote.priceImpactPct}%`);
  } else {
    console.log('❌ Failed to get quote.');
  }

  // NOTE: To execute a trade, you would need to:
  // 1. Load your private key from .env
  // 2. Post the quote to JUPITER_SWAP_API to get the serialized transaction
  // 3. Sign the transaction with your keypair
  // 4. Send the transaction to the network
}

main();

