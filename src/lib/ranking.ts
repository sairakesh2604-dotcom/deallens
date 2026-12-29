import type {
  Property,
  InvestmentStrategy,
  InvestmentAssumptions,
} from "../types/property";

import {
  calculateFlip,
  calculateRental,
  DEFAULT_ASSUMPTIONS,
} from "./calculations";

export interface RankedProperty {
  property: Property;
  returnPercent: number;
  income: number;
  explanation: string;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function rankProperties(
  properties: readonly Property[],
  strategy: InvestmentStrategy,
  assumptions: InvestmentAssumptions = DEFAULT_ASSUMPTIONS
): RankedProperty[] {
  const ranked: RankedProperty[] = [];

  for (const property of properties) {
    const status = property.status.trim().toLowerCase();

    if (status !== "active" && status !== "new") {
      continue;
    }

    if (strategy === "flip") {
      const result = calculateFlip(property, assumptions);

      if (
        !result ||
        !Number.isFinite(result.roi) ||
        result.netProfit <= 0
      ) {
        continue;
      }

      ranked.push({
        property,
        returnPercent: result.roi,
        income: result.netProfit,
        explanation:
          `${result.roi.toFixed(1)}% estimated ROI ` +
          `with ${formatCurrency(result.netProfit)} ` +
          `in projected profit after modeled costs.`,
      });
    } else {
      const result = calculateRental(property, assumptions);

      if (
        !result ||
        !Number.isFinite(result.yieldOnCost) ||
        result.noi <= 0
      ) {
        continue;
      }

      ranked.push({
        property,
        returnPercent: result.yieldOnCost,
        income: result.noi,
        explanation:
          `${result.yieldOnCost.toFixed(1)}% yield on cost ` +
          `with ${formatCurrency(result.noi)} ` +
          `in estimated annual operating income.`,
      });
    }
  }

  return ranked.sort((a, b) => {
    return (
      b.returnPercent - a.returnPercent ||
      b.income - a.income ||
      a.property.id.localeCompare(b.property.id)
    );
  });
}

export function getTopRecommendations(
  properties: readonly Property[],
  strategy: InvestmentStrategy,
  assumptions: InvestmentAssumptions = DEFAULT_ASSUMPTIONS
): RankedProperty[] {
  return rankProperties(
    properties,
    strategy,
    assumptions
  ).slice(0, 3);
}