import { describe, expect, it } from "vitest";

import {
  calculateFlip,
  calculateRental,
  DEFAULT_ASSUMPTIONS,
} from "../src/lib/calculations";

import type { Property } from "../src/types/property";

import properties from "../data/properties.json";

const property: Property = {
  id: "P001",
  address: "1525 Hickory Ln",
  city: "Fort Worth",
  state: "TX",
  zip: "76114",
  property_type: "Single Family",
  beds: 2,
  baths: 3,
  sqft: 1976,
  year_built: 1986,
  lot_sqft: 5535,
  list_price: 156000,
  arv_estimate: 254000,
  repair_estimate: 25000,
  rent_estimate_monthly: 2660,
  days_listed: 28,
  status: "Active",
  source: "Partner Feed",
};

describe("Fix and flip calculations", () => {
  it("calculates gross spread correctly", () => {
    const result = calculateFlip(property);

    expect(result?.grossSpread).toBe(73000);
  });

  it("calculates selling expenses correctly", () => {
    const result = calculateFlip(property);

    expect(result?.sellingCosts).toBeCloseTo(15240, 2);
  });

  it("calculates total investment correctly", () => {
    const result = calculateFlip(property);

    expect(result?.totalInvestment).toBeCloseTo(187120, 2);
  });

  it("calculates estimated profit correctly", () => {
    const result = calculateFlip(property);

    expect(result?.netProfit).toBeCloseTo(51640, 2);
  });

  it("calculates project ROI correctly", () => {
    const result = calculateFlip(property);

    expect(result?.roi).toBeCloseTo(27.60, 2);
  });

  it("calculates break-even resale value", () => {
    const result = calculateFlip(property);

    expect(result?.breakEvenArv).toBeCloseTo(199063.83, 2);
  });

  it("handles a 20 percent repair increase", () => {
    const result = calculateFlip(property, {
      ...DEFAULT_ASSUMPTIONS,
      repairIncreasePercent: 20,
    });

    expect(result?.adjustedRepairs).toBe(30000);
    expect(result?.netProfit).toBe(46640);
  });

  it("supports properties requiring zero repairs", () => {
    const result = calculateFlip({
      ...property,
      repair_estimate: 0,
    });

    expect(result?.netProfit).toBe(76640);
  });

  it("preserves negative profits", () => {
    const result = calculateFlip({
      ...property,
      arv_estimate: 160000,
    });

    expect(result?.netProfit).toBeLessThan(0);
  });

  it("rejects missing ARV", () => {
    const result = calculateFlip({
      ...property,
      arv_estimate: null,
    });

    expect(result).toBeNull();
  });

  it("rejects zero purchase prices", () => {
    const result = calculateFlip({
      ...property,
      list_price: 0,
    });

    expect(result).toBeNull();
  });

  it("rejects missing repair estimates", () => {
    const result = calculateFlip({
      ...property,
      repair_estimate: null,
    });

    expect(result).toBeNull();
  });
});

describe("Rental calculations", () => {
  it("calculates annual rental income", () => {
    const result = calculateRental(property);

    expect(result?.annualRent).toBe(31920);
  });

  it("calculates vacancy allowance", () => {
    const result = calculateRental(property);

    expect(result?.vacancyLoss).toBeCloseTo(1596, 2);
  });

  it("calculates net operating income", () => {
    const result = calculateRental(property);

    expect(result?.noi).toBeCloseTo(19710.6, 2);
  });

  it("calculates gross rental yield", () => {
    const result = calculateRental(property);

    expect(result?.grossYield).toBeCloseTo(20.46, 2);
  });

  it("calculates yield on cost", () => {
    const result = calculateRental(property);

    expect(result?.yieldOnCost).toBeCloseTo(10.71, 2);
  });

  it("rejects missing monthly rent", () => {
    const result = calculateRental({
      ...property,
      rent_estimate_monthly: null,
    });

    expect(result).toBeNull();
  });

  it("supports a fully vacant property", () => {
    const result = calculateRental(property, {
      ...DEFAULT_ASSUMPTIONS,
      vacancyPercent: 100,
    });

    expect(result?.noi).toBe(0);
  });

  it("rejects invalid vacancy percentages", () => {
    const result = calculateRental(property, {
      ...DEFAULT_ASSUMPTIONS,
      vacancyPercent: 110,
    });

    expect(result).toBeNull();
  });
});

describe("Official dataset verification", () => {
  it("contains 30 properties", () => {
    expect(properties).toHaveLength(30);
  });

  it("contains unique property IDs", () => {
    const ids = properties.map((item) => item.id);

    expect(new Set(ids).size).toBe(properties.length);
  });

  it("matches the official P001 financial inputs", () => {
    const listing = properties.find(
      (item) => item.id === "P001"
    );

    expect(listing).toMatchObject({
      list_price: 156000,
      arv_estimate: 254000,
      repair_estimate: 25000,
      rent_estimate_monthly: 2660,
    });
  });
});
describe("Investment stress scenarios", () => {
  it("calculates combined repair and resale changes", () => {
    const result = calculateFlip(
      {
        ...property,
        arv_estimate: 228600,
      },
      {
        ...DEFAULT_ASSUMPTIONS,
        repairIncreasePercent: 20,
      }
    );

    expect(result?.adjustedRepairs).toBe(30000);

    expect(result?.sellingCosts)
      .toBeCloseTo(13716, 2);

    expect(result?.totalInvestment)
      .toBeCloseTo(192120, 2);

    expect(result?.netProfit)
      .toBeCloseTo(22764, 2);

    expect(result?.roi)
      .toBeCloseTo(11.85, 2);
  });

  it("identifies losses under a severe resale decline", () => {
    const result = calculateFlip(
      {
        ...property,
        arv_estimate: 177800,
      },
      {
        ...DEFAULT_ASSUMPTIONS,
        repairIncreasePercent: 20,
      }
    );

    expect(result?.netProfit)
      .toBeCloseTo(-24988, 2);

    expect(result?.roi).toBeLessThan(0);
  });

  it("keeps NOI unchanged when only repairs increase", () => {
    const original = calculateRental(property);

    const stressed = calculateRental(property, {
      ...DEFAULT_ASSUMPTIONS,
      repairIncreasePercent: 20,
    });

    expect(stressed?.noi).toBe(original?.noi);

    expect(stressed?.yieldOnCost)
      .toBeLessThan(original!.yieldOnCost);
  });

  it("reduces NOI when monthly rent decreases by 10%", () => {
    const result = calculateRental({
      ...property,
      rent_estimate_monthly: 2394,
    });

    expect(result?.annualRent).toBe(28728);

    expect(result?.noi)
      .toBeCloseTo(17739.54, 2);
  });
});