"use client";

import {
  Trophy,
  ArrowLeftRight,
  ArrowUpRight,
} from "lucide-react";

import type {
  Property,
  InvestmentStrategy,
} from "@/types/property";

import {
  calculateFlip,
  calculateRental,
  DEFAULT_ASSUMPTIONS,
} from "@/lib/calculations";

import { rankProperties } from "@/lib/ranking";

import {
  formatCurrency,
  formatPercent,
} from "@/lib/formatters";

interface ComparisonTableProps {
  properties: Property[];
  strategy: InvestmentStrategy;
  onView: (property: Property) => void;
}

interface ComparisonRow {
  label: string;
  values: (number | null | undefined)[];
  type: "currency" | "percent";
  highlight?: boolean;
}

export default function ComparisonTable({
  properties,
  strategy,
  onView,
}: ComparisonTableProps) {
  if (properties.length < 2) {
    return null;
  }

  const isFlip = strategy === "flip";

  const ranked = rankProperties(properties, strategy);

  const bestProperty = ranked[0];

  const comparison = properties.map((property) => {
    const flip = calculateFlip(property);

    const rental = calculateRental(property);

    const stressedAssumptions = {
      ...DEFAULT_ASSUMPTIONS,
      repairIncreasePercent: 20,
    };

    const stressedFlip = calculateFlip(
      property,
      stressedAssumptions
    );

    const stressedRental = calculateRental(
      property,
      stressedAssumptions
    );

    return {
      property,
      flip,
      rental,
      stressedFlip,
      stressedRental,
    };
  });

  const commonRows: ComparisonRow[] = [
    {
      label: "Purchase price",
      values: comparison.map(
        (item) => item.property.list_price
      ),
      type: "currency",
    },
    {
      label: "Estimated repairs",
      values: comparison.map(
        (item) => item.property.repair_estimate
      ),
      type: "currency",
    },
    {
      label: "Closing costs",
      values: comparison.map((item) =>
        isFlip
          ? item.flip?.closingCosts
          : item.rental?.closingCosts
      ),
      type: "currency",
    },
  ];

  const flipRows: ComparisonRow[] = [
    {
      label: "Estimated ARV",
      values: comparison.map(
        (item) => item.flip?.arv
      ),
      type: "currency",
    },
    {
      label: "Holding expenses",
      values: comparison.map(
        (item) => item.flip?.holdingCosts
      ),
      type: "currency",
    },
    {
      label: "Selling expenses",
      values: comparison.map(
        (item) => item.flip?.sellingCosts
      ),
      type: "currency",
    },
    {
      label: "Total investment",
      values: comparison.map(
        (item) => item.flip?.totalInvestment
      ),
      type: "currency",
    },
    {
      label: "Gross spread",
      values: comparison.map(
        (item) => item.flip?.grossSpread
      ),
      type: "currency",
    },
    {
      label: "Break-even resale price",
      values: comparison.map(
        (item) => item.flip?.breakEvenArv
      ),
      type: "currency",
    },
    {
      label: "Estimated profit",
      values: comparison.map(
        (item) => item.flip?.netProfit
      ),
      type: "currency",
      highlight: true,
    },
    {
      label: "Project ROI",
      values: comparison.map(
        (item) => item.flip?.roi
      ),
      type: "percent",
      highlight: true,
    },
    {
      label: "Profit with 20% extra repairs",
      values: comparison.map(
        (item) => item.stressedFlip?.netProfit
      ),
      type: "currency",
    },
  ];

  const rentalRows: ComparisonRow[] = [
    {
      label: "Acquisition cost",
      values: comparison.map(
        (item) => item.rental?.acquisitionCost
      ),
      type: "currency",
    },
    {
      label: "Monthly rent",
      values: comparison.map(
        (item) => item.rental?.monthlyRent
      ),
      type: "currency",
    },
    {
      label: "Annual rent",
      values: comparison.map(
        (item) => item.rental?.annualRent
      ),
      type: "currency",
    },
    {
      label: "Vacancy allowance",
      values: comparison.map(
        (item) => item.rental?.vacancyLoss
      ),
      type: "currency",
    },
    {
      label: "Operating expenses",
      values: comparison.map(
        (item) => item.rental?.operatingExpenses
      ),
      type: "currency",
    },
    {
      label: "Annual NOI",
      values: comparison.map(
        (item) => item.rental?.noi
      ),
      type: "currency",
      highlight: true,
    },
    {
      label: "Gross rental yield",
      values: comparison.map(
        (item) => item.rental?.grossYield
      ),
      type: "percent",
    },
    {
      label: "Yield on cost",
      values: comparison.map(
        (item) => item.rental?.yieldOnCost
      ),
      type: "percent",
      highlight: true,
    },
    {
      label: "Yield with 20% extra repairs",
      values: comparison.map(
        (item) => item.stressedRental?.yieldOnCost
      ),
      type: "percent",
    },
  ];

  const rows = [
    ...commonRows,
    ...(isFlip ? flipRows : rentalRows),
  ];

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Comparison heading */}

      <div className="border-b border-slate-200 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
            <ArrowLeftRight size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#102A43]">
              Compare investments
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isFlip
                ? "Compare renovation costs and resale returns."
                : "Compare rental income and long-term yields."}
            </p>
          </div>
        </div>

        {/* Recommendation summary */}

        {bestProperty ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <Trophy
              size={22}
              className="mt-0.5 shrink-0 text-emerald-700"
            />

            <div>
              <p className="font-semibold text-emerald-900">
                Highest-ranked eligible property
              </p>

              <p className="mt-1 text-sm font-medium text-emerald-800">
                {bestProperty.property.address},{" "}
                {bestProperty.property.city}
              </p>

              <p className="mt-1 text-sm leading-6 text-emerald-700">
                {bestProperty.explanation}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            None of these properties currently meet the
            recommendation criteria for this strategy.
          </div>
        )}
      </div>

      {/* Comparison table */}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">

          <thead>
            <tr className="bg-[#102A43] text-white">
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-[155px] bg-[#102A43] px-4 py-5 text-left font-semibold"
              >
                Investment metrics
              </th>

              {properties.map((property) => (
                <th
                  scope="col"
                  key={property.id}
                  className="min-w-[155px] px-4 py-5 text-left align-top"
                >
                  {bestProperty?.property.id ===
                    property.id && (
                    <div className="mb-2 inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-1 text-[10px] font-semibold text-white">
                      <Trophy size={12} />
                      TOP PICK
                    </div>
                  )}

                  <p className="font-semibold">
                    {property.address}
                  </p>

                  <p className="mt-1 text-xs font-normal text-slate-300">
                    {property.city}, {property.state}
                  </p>

                  <p className="mt-1 text-xs font-normal text-slate-300">
                    {property.status}
                  </p>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr
                key={row.label}
                className={
                  row.highlight
                    ? "bg-emerald-50"
                    : "bg-white hover:bg-slate-50"
                }
              >
                <th
                  scope="row"
                  className={`sticky left-0 px-4 py-4 text-left ${
                    row.highlight
                      ? "bg-emerald-50 font-bold text-emerald-900"
                      : "bg-white font-medium text-slate-600"
                  }`}
                >
                  {row.label}
                </th>

                {row.values.map((value, index) => (
                  <td
                    key={properties[index].id}
                    className={`whitespace-nowrap px-4 py-4 ${
                      value !== undefined &&
                      value !== null &&
                      value < 0
                        ? "font-semibold text-red-600"
                        : row.highlight
                        ? "font-bold text-emerald-800"
                        : "font-medium text-slate-800"
                    }`}
                  >
                    {value === undefined || value === null
                      ? "N/A"
                      : row.type === "currency"
                      ? formatCurrency(value)
                      : formatPercent(value)}
                  </td>
                ))}
              </tr>
            ))}

            <tr>
              <td className="sticky left-0 bg-white px-4 py-5 font-medium text-slate-600">
                Detailed analysis
              </td>

              {properties.map((property) => (
                <td
                  key={property.id}
                  className="px-4 py-5"
                >
                  <button
                    type="button"
                    onClick={() => onView(property)}
                    className="flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-emerald-700 hover:text-emerald-900"
                  >
                    View analysis
                    <ArrowUpRight size={15} />
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Explanation */}

      <div className="border-t border-slate-200 bg-slate-50 p-5">

        <p className="text-xs leading-5 text-slate-500">
          {isFlip
            ? "Ranked by estimated project ROI, followed by estimated profit."
            : "Ranked by yield on cost, followed by annual net operating income."}
          {" "}Only eligible new and active listings with
          positive returns can receive the top-pick label.
        </p>

        <p className="mt-2 text-xs leading-5 text-slate-500">
          The repair-overrun scenario increases estimated
          renovation expenses by 20% while keeping other
          assumptions unchanged.
        </p>

        <p className="mt-2 text-xs font-medium text-slate-500 md:hidden">
          Swipe horizontally to compare all properties.
        </p>
      </div>
    </section>
  );
}