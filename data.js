// Synthetic sample holdings for the prototype. These are not real positions,
// prices, or recommendations.
export const ORBITS = {
  "US equities": 5.2,
  "International equities": 7.4,
  Bonds: 9.4,
  Alternatives: 11.2,
  Cash: 3.4,
};

export const HOLDINGS = [
  { symbol: "CORE", name: "Core Equity Fund", assetClass: "US equities", weight: 0.24, risk: 0.62, dayReturn: 0.008 },
  { symbol: "GROW", name: "Growth Equity Fund", assetClass: "US equities", weight: 0.14, risk: 0.81, dayReturn: 0.014 },
  { symbol: "INTL", name: "International Equity Fund", assetClass: "International equities", weight: 0.16, risk: 0.68, dayReturn: -0.004 },
  { symbol: "EMRG", name: "Emerging Markets Fund", assetClass: "International equities", weight: 0.07, risk: 0.88, dayReturn: -0.011 },
  { symbol: "BOND", name: "Aggregate Bond Fund", assetClass: "Bonds", weight: 0.18, risk: 0.28, dayReturn: 0.002 },
  { symbol: "TIPS", name: "Inflation-Protected Bonds", assetClass: "Bonds", weight: 0.06, risk: 0.34, dayReturn: 0.001 },
  { symbol: "REIT", name: "Real Estate Fund", assetClass: "Alternatives", weight: 0.05, risk: 0.74, dayReturn: 0.005 },
  { symbol: "GOLD", name: "Gold Trust", assetClass: "Alternatives", weight: 0.05, risk: 0.55, dayReturn: -0.002 },
  { symbol: "CASH", name: "Cash Reserve", assetClass: "Cash", weight: 0.05, risk: 0.05, dayReturn: 0.000 },
];
