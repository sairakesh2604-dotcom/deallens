import { describe, expect, it } from "vitest";

import {
  rankProperties,
  getTopRecommendations,
} from "../src/lib/ranking";

import {
  DEFAULT_ASSUMPTIONS,
} from "../src/lib/calculations";

import type { Property } from "../src/types/property";

import properties from "../data/properties.json";

const baseProperty: Property = {
  ...properties[0],
  status: "Active",
};

describe("Property ranking", () => {
  it("returns a maximum of three recommendations", () => {
    const result = getTopRecommendations(
      properties,
      "flip"
    );

    expect(result.length).toBeLessThanOrEqual(3);
    expect(result.length).toBeGreaterThan(0);
  });

  it("ranks flip properties by ROI descending", () => {
    const results = rankProperties(properties, "flip");

    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].returnPercent)
        .toBeGreaterThanOrEqual(results[i].returnPercent);
    }
  });

  it("ranks rental properties by yield descending", () => {
    const results = rankProperties(properties, "rental");

    expect(results.length).toBeGreaterThan(0);

    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].returnPercent)
        .toBeGreaterThanOrEqual(results[i].returnPercent);
    }
  });

  it("excludes pending properties", () => {
    const result = rankProperties(
      [{ ...baseProperty, status: "Pending" }],
      "flip"
    );

    expect(result).toHaveLength(0);
  });

  it("excludes unprofitable flip investments", () => {
    const result = rankProperties(
      [{ ...baseProperty, arv_estimate: 100000 }],
      "flip"
    );

    expect(result).toHaveLength(0);
  });

  it("excludes missing rental estimates", () => {
    const result = rankProperties(
      [{ ...baseProperty, rent_estimate_monthly: null }],
      "rental"
    );

    expect(result).toHaveLength(0);
  });

  it("allows rental analysis when ARV is missing", () => {
    const result = rankProperties(
      [{ ...baseProperty, arv_estimate: null }],
      "rental"
    );

    expect(result).toHaveLength(1);
  });

  it("handles an empty dataset", () => {
    expect(rankProperties([], "flip")).toEqual([]);
  });

  it("does not force three recommendations", () => {
    const result = getTopRecommendations(
      [baseProperty],
      "flip"
    );

    expect(result).toHaveLength(1);
  });

  it("uses property ID for identical returns", () => {
    const result = rankProperties(
      [
        { ...baseProperty, id: "P002" },
        { ...baseProperty, id: "P001" },
      ],
      "flip"
    );

    expect(result[0].property.id).toBe("P001");
  });

  it("responds to increased repair expenses", () => {
    const original = rankProperties(
      [baseProperty],
      "flip"
    );

    const stressed = rankProperties(
      [baseProperty],
      "flip",
      {
        ...DEFAULT_ASSUMPTIONS,
        repairIncreasePercent: 20,
      }
    );

    expect(stressed[0].returnPercent)
      .toBeLessThan(original[0].returnPercent);
  });

  it("provides a readable recommendation explanation", () => {
    const result = rankProperties(
      [baseProperty],
      "flip"
    );

    expect(result[0].explanation).toContain("ROI");
    expect(result[0].explanation).toContain("$51,640");
  });

  it("does not modify the original dataset", () => {
    const original = JSON.stringify(properties);

    rankProperties(properties, "flip");

    expect(JSON.stringify(properties)).toBe(original);
  });
});