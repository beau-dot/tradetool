import { getDb } from "../api/queries/connection";
import * as schema from "./schema";

const db = getDb();

const indicatorData = [
  { name: "Volume Profile Pro", description: "See where the real money is sitting. Identifies high-probability S/R zones based on accumulated trading volume.", tier: "paper" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_VP" },
  { name: "Liquidity Swings", description: "Automatically map liquidity pools and swing points. Know where stop hunts happen before they do.", tier: "paper" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_LS" },
  { name: "Market Cipher", description: "Multi-timeframe confluence engine. Combines momentum, volatility, and trend signals into one clear action plan.", tier: "scalper" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_MC" },
  { name: "Smart Money Concepts", description: "Order blocks, fair value gaps, and break of structure detection. Trade with institutional logic.", tier: "scalper" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_SMC" },
  { name: "Order Flow Analyzer", description: "Real-time order flow analysis with delta footprint and cumulative volume delta.", tier: "whale" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_OFA" },
  { name: "Divergence Engine", description: "Advanced divergence detection across RSI, MACD, and Stochastic. Early reversal signals.", tier: "whale" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_DE" },
  { name: "Alert Automator", description: "Automated alert generation based on multi-condition triggers. Never miss a setup.", tier: "whale" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_AA" },
  { name: "TradeTool Suite", description: "The complete flagship bundle. All indicators working in concert for institutional-grade edge.", tier: "whale" as const, tradingviewUrl: "https://www.tradingview.com/script/invite/PLACEHOLDER_SUITE" },
];

async function seed() {
  const existing = await db.query.indicators.findMany();
  if (existing.length > 0) {
    console.log(`Already ${existing.length} indicators seeded. Skipping.`);
    return;
  }

  for (const ind of indicatorData) {
    db.insert(schema.indicators).values(ind).run();
  }
  console.log(`Seeded ${indicatorData.length} indicators.`);
}

seed().catch(console.error);
