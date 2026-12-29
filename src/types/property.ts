export interface Property {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string | number;
  property_type: string;
  beds: number;
  baths: number;
  sqft: number;
  year_built: number;
  lot_sqft: number;
  list_price: number;
  arv_estimate: number | null;
  repair_estimate: number | null;
  rent_estimate_monthly: number | null;
  days_listed: number;
  status: string;
  source: string;
}

export type InvestmentStrategy = "flip" | "rental";

export interface InvestmentAssumptions {
  sellingCostPercent: number;
  closingCostPercent: number;
  holdingMonths: number;
  monthlyHoldingCost: number;
  vacancyPercent: number;
  operatingExpensePercent: number;
  repairIncreasePercent: number;
}