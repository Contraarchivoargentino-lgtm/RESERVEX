export const MOCK_PLANS = {
  current: "Pro (simulado)",
  options: ["Free", "Pro", "Enterprise", "Market Maker"],
};

export const MOCK_ENTERPRISE_USAGE = {
  requests24h: 12840,
  requestsLimit: 100000,
  quoteVolume: "$12.4M USDC notional",
  execVolume: "$890k (testnet)",
  topRoutes: [
    { path: "GET /api/quote", hits: 6200, note: "stable → stable" },
    { path: "GET /api/routes", hits: 2100, note: "multi-hop" },
    { path: "POST /api/build-swap", hits: 1900, note: "calldata" },
    { path: "GET /api/arbitrage/opportunities", hits: 980, note: "internal pools" },
  ],
};
