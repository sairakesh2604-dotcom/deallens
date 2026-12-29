import type {
  Property,
  InvestmentAssumptions,
} from "../types/property";

export const DEFAULT_ASSUMPTIONS: InvestmentAssumptions = {
  sellingCostPercent: 6,
  closingCostPercent: 2,
  holdingMonths: 6,
  monthlyHoldingCost: 500,
  vacancyPercent: 5,
  operatingExpensePercent: 35,
  repairIncreasePercent: 0,
};

function isValidAmount(
  value: number | null | undefined
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  );
}

function isValidPercent(value: number): boolean {
  return isValidAmount(value) && value <= 100;
}

function calculateAcquisition(
  property: Property,
  assumptions: InvestmentAssumptions
) {
  const {
    list_price,
    repair_estimate,
  } = property;

  if (
    !isValidAmount(list_price) ||
    list_price === 0 ||
    !isValidAmount(repair_estimate) ||
    !isValidPercent(assumptions.closingCostPercent) ||
    !isValidAmount(assumptions.repairIncreasePercent)
  ) {
    return null;
  }

  const adjustedRepairs =
    repair_estimate *
    (1 + assumptions.repairIncreasePercent / 100);

  const closingCosts =
    list_price * (assumptions.closingCostPercent / 100);

  const acquisitionCost =
    list_price + adjustedRepairs + closingCosts;

  return {
    purchasePrice: list_price,
    adjustedRepairs,
    closingCosts,
    acquisitionCost,
  };
}

export function calculateFlip(
  property: Property,
  assumptions: InvestmentAssumptions = DEFAULT_ASSUMPTIONS
) {
  const acquisition = calculateAcquisition(
    property,
    assumptions
  );

  const arv = property.arv_estimate;

  if (
    !acquisition ||
    !isValidAmount(arv) ||
    arv === 0 ||
    !isValidPercent(assumptions.sellingCostPercent) ||
    !isValidAmount(assumptions.holdingMonths) ||
    !isValidAmount(assumptions.monthlyHoldingCost)
  ) {
    return null;
  }

  const sellingCosts =
    arv * (assumptions.sellingCostPercent / 100);

  const holdingCosts =
    assumptions.holdingMonths *
    assumptions.monthlyHoldingCost;

  const totalInvestment =
    acquisition.acquisitionCost + holdingCosts;

  const grossSpread =
    arv -
    acquisition.purchasePrice -
    acquisition.adjustedRepairs;

  const netProfit =
    arv - totalInvestment - sellingCosts;

  const roi =
    (netProfit / totalInvestment) * 100;

  const breakEvenArv =
    assumptions.sellingCostPercent < 100
      ? totalInvestment /
        (1 - assumptions.sellingCostPercent / 100)
      : null;

  return {
    ...acquisition,
    arv,
    sellingCosts,
    holdingCosts,
    totalInvestment,
    grossSpread,
    netProfit,
    roi,
    breakEvenArv,
  };
}

export function calculateRental(
  property: Property,
  assumptions: InvestmentAssumptions = DEFAULT_ASSUMPTIONS
) {
  const acquisition = calculateAcquisition(
    property,
    assumptions
  );

  const monthlyRent = property.rent_estimate_monthly;

  if (
    !acquisition ||
    !isValidAmount(monthlyRent) ||
    monthlyRent === 0 ||
    !isValidPercent(assumptions.vacancyPercent) ||
    !isValidPercent(assumptions.operatingExpensePercent)
  ) {
    return null;
  }

  const annualRent = monthlyRent * 12;

  const vacancyLoss =
    annualRent * (assumptions.vacancyPercent / 100);

  const effectiveIncome =
    annualRent - vacancyLoss;

  const operatingExpenses =
    effectiveIncome *
    (assumptions.operatingExpensePercent / 100);

  const noi =
    effectiveIncome - operatingExpenses;

  const grossYield =
    (annualRent / acquisition.purchasePrice) * 100;

  const yieldOnCost =
    (noi / acquisition.acquisitionCost) * 100;

  const monthlyOperatingIncome = noi / 12;

  return {
    ...acquisition,
    monthlyRent,
    annualRent,
    vacancyLoss,
    effectiveIncome,
    operatingExpenses,
    noi,
    grossYield,
    yieldOnCost,
    monthlyOperatingIncome,
  };
}