"use client";

import { useState } from "react";

import {
  SlidersHorizontal,
  RotateCcw,
  AlertTriangle,
  TrendingDown,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

import type {
  Property,
  InvestmentStrategy,
} from "@/types/property";

import {
  calculateFlip,
  calculateRental,
  DEFAULT_ASSUMPTIONS,
} from "@/lib/calculations";

import {
  formatCurrency,
  formatPercent,
} from "@/lib/formatters";

interface StressTestProps {
  property: Property;
  strategy: InvestmentStrategy;
}

export default function StressTest({
  property,
  strategy,
}: StressTestProps) {
  const [repairIncrease, setRepairIncrease] = useState(0);
  const [incomeDecrease, setIncomeDecrease] = useState(0);

  const isFlip = strategy === "flip";

  const adjustedProperty: Property = {
    ...property,

    arv_estimate:
      isFlip && property.arv_estimate !== null
        ? property.arv_estimate *
          (1 - incomeDecrease / 100)
        : property.arv_estimate,

    rent_estimate_monthly:
      !isFlip && property.rent_estimate_monthly !== null
        ? property.rent_estimate_monthly *
          (1 - incomeDecrease / 100)
        : property.rent_estimate_monthly,
  };

  const assumptions = {
    ...DEFAULT_ASSUMPTIONS,
    repairIncreasePercent: repairIncrease,
  };

  const originalFlip = calculateFlip(property);

  const adjustedFlip = calculateFlip(
    adjustedProperty,
    assumptions
  );

  const originalRental = calculateRental(property);

  const adjustedRental = calculateRental(
    adjustedProperty,
    assumptions
  );

  const originalIncome = isFlip
    ? originalFlip?.netProfit
    : originalRental?.noi;

  const adjustedIncome = isFlip
    ? adjustedFlip?.netProfit
    : adjustedRental?.noi;

  const originalReturn = isFlip
    ? originalFlip?.roi
    : originalRental?.yieldOnCost;

  const adjustedReturn = isFlip
    ? adjustedFlip?.roi
    : adjustedRental?.yieldOnCost;

  if (
    originalIncome === undefined ||
    adjustedIncome === undefined ||
    originalReturn === undefined ||
    adjustedReturn === undefined
  ) {
    return (
      <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
        Insufficient data to run this stress test.
      </div>
    );
  }

  const difference = adjustedIncome - originalIncome;

  const adjustedRepairs = isFlip
    ? adjustedFlip?.adjustedRepairs
    : adjustedRental?.adjustedRepairs;

  const chartData = [
    {
      name: "Original",
      value: Number(originalReturn.toFixed(2)),
    },
    {
      name: "Adjusted",
      value: Number(adjustedReturn.toFixed(2)),
    },
  ];

  function resetScenario() {
    setRepairIncrease(0);
    setIncomeDecrease(0);
  }

  return (
    <section className="mt-7 border-t border-slate-200 pt-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={20}
            className="text-emerald-700"
          />

          <h3 className="text-lg font-bold text-[#102A43]">
            What if?
          </h3>
        </div>

        <button
          type="button"
          onClick={resetScenario}
          className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Explore how unexpected costs and changing market
        conditions could affect your investment.
      </p>

      {/* Repair cost slider */}

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <label
            htmlFor="repair-increase"
            className="text-sm font-semibold text-slate-700"
          >
            Repair cost increase
          </label>

          <span className="rounded-lg bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700">
            +{repairIncrease}%
          </span>
        </div>

        <input
          id="repair-increase"
          type="range"
          min="0"
          max="50"
          step="5"
          value={repairIncrease}
          onChange={(event) =>
            setRepairIncrease(Number(event.target.value))
          }
          className="mt-3 w-full accent-emerald-700"
        />

        <div className="mt-1 flex justify-between text-xs text-slate-500">
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Adjusted repairs:{" "}
          <strong className="text-slate-800">
            {adjustedRepairs !== undefined
              ? formatCurrency(adjustedRepairs)
              : "N/A"}
          </strong>
        </p>
      </div>

      {/* Resale or rental decrease slider */}

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <label
            htmlFor="income-decrease"
            className="text-sm font-semibold text-slate-700"
          >
            {isFlip
              ? "Resale value decrease"
              : "Monthly rent decrease"}
          </label>

          <span className="rounded-lg bg-rose-50 px-3 py-1 text-sm font-bold text-rose-700">
            −{incomeDecrease}%
          </span>
        </div>

        <input
          id="income-decrease"
          type="range"
          min="0"
          max="30"
          step="5"
          value={incomeDecrease}
          onChange={(event) =>
            setIncomeDecrease(Number(event.target.value))
          }
          className="mt-3 w-full accent-emerald-700"
        />

        <div className="mt-1 flex justify-between text-xs text-slate-500">
          <span>0%</span>
          <span>15%</span>
          <span>30%</span>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {isFlip ? "Adjusted ARV: " : "Adjusted rent: "}

          <strong className="text-slate-800">
            {isFlip
              ? formatCurrency(
                  adjustedProperty.arv_estimate ?? 0
                )
              : formatCurrency(
                  adjustedProperty.rent_estimate_monthly ?? 0
                )}
          </strong>
        </p>
      </div>

      {/* Results */}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-100 p-4">
          <p className="text-xs font-medium text-slate-500">
            Original {isFlip ? "profit" : "annual NOI"}
          </p>

          <p className="mt-2 text-lg font-bold text-[#102A43] sm:text-xl">
            {formatCurrency(originalIncome)}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-600">
            {formatPercent(originalReturn)}
            {isFlip ? " ROI" : " yield"}
          </p>
        </div>

        <div
          className={`rounded-xl p-4 ${
            adjustedIncome > 0
              ? "bg-emerald-50"
              : "bg-red-50"
          }`}
        >
          <p className="text-xs font-medium text-slate-500">
            Adjusted {isFlip ? "profit" : "annual NOI"}
          </p>

          <p
            className={`mt-2 text-lg font-bold sm:text-xl ${
              adjustedIncome > 0
                ? "text-emerald-700"
                : "text-red-700"
            }`}
          >
            {formatCurrency(adjustedIncome)}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-600">
            {formatPercent(adjustedReturn)}
            {isFlip ? " ROI" : " yield"}
          </p>
        </div>
      </div>
      {/* Detailed investment breakdown */}

{isFlip && originalFlip && adjustedFlip && (
  <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">

    <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
      <h4 className="text-sm font-semibold text-[#102A43]">
        Investment breakdown
      </h4>

      <p className="mt-1 text-xs text-slate-500">
        See exactly how your assumptions affect each cost.
      </p>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead className="bg-white text-slate-500">
          <tr>
            <th className="px-3 py-3 font-medium">
              Financial metric
            </th>

            <th className="px-3 py-3 text-right font-medium">
              Original
            </th>

            <th className="px-3 py-3 text-right font-medium">
              Adjusted
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {[
            {
              label: "Purchase price",
              original: originalFlip.purchasePrice,
              adjusted: adjustedFlip.purchasePrice,
            },
            {
              label: "Repair costs",
              original: originalFlip.adjustedRepairs,
              adjusted: adjustedFlip.adjustedRepairs,
            },
            {
              label: "Closing costs",
              original: originalFlip.closingCosts,
              adjusted: adjustedFlip.closingCosts,
            },
            {
              label: "Holding expenses",
              original: originalFlip.holdingCosts,
              adjusted: adjustedFlip.holdingCosts,
            },
            {
              label: "Total investment",
              original: originalFlip.totalInvestment,
              adjusted: adjustedFlip.totalInvestment,
            },
            {
              label: "Resale value",
              original: originalFlip.arv,
              adjusted: adjustedFlip.arv,
            },
            {
              label: "Selling expenses",
              original: originalFlip.sellingCosts,
              adjusted: adjustedFlip.sellingCosts,
            },
          ].map((row) => (
            <tr
              key={row.label}
              className={
                row.label === "Total investment"
                  ? "bg-slate-50 font-semibold"
                  : ""
              }
            >
              <td className="px-3 py-3 text-slate-700">
                {row.label}
              </td>

              <td className="whitespace-nowrap px-3 py-3 text-right text-slate-600">
                {formatCurrency(row.original)}
              </td>

              <td
                className={`whitespace-nowrap px-3 py-3 text-right ${
                  row.original !== row.adjusted
                    ? "font-semibold text-amber-700"
                    : "text-slate-700"
                }`}
              >
                {formatCurrency(row.adjusted)}
              </td>
            </tr>
          ))}

          <tr className="bg-slate-50 font-bold">
            <td className="px-3 py-3 text-[#102A43]">
              Estimated profit
            </td>

            <td className="px-3 py-3 text-right">
              {formatCurrency(originalFlip.netProfit)}
            </td>

            <td
              className={`px-3 py-3 text-right ${
                adjustedFlip.netProfit > 0
                  ? "text-emerald-700"
                  : "text-red-700"
              }`}
            >
              {formatCurrency(adjustedFlip.netProfit)}
            </td>
          </tr>

          <tr className="bg-slate-50 font-bold">
            <td className="px-3 py-3 text-[#102A43]">
              Project ROI
            </td>

            <td className="px-3 py-3 text-right">
              {formatPercent(originalFlip.roi)}
            </td>

            <td
              className={`px-3 py-3 text-right ${
                adjustedFlip.roi > 0
                  ? "text-emerald-700"
                  : "text-red-700"
              }`}
            >
              {formatPercent(adjustedFlip.roi)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-xs leading-5 text-slate-500">
        Estimated profit = Resale value − Total investment
        − Selling expenses.
      </p>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        ROI = Estimated profit ÷ Total investment × 100.
      </p>
    </div>
  </div>
)}
{/* Rental investment breakdown */}

{!isFlip && originalRental && adjustedRental && (
  <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">

    <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
      <h4 className="text-sm font-semibold text-[#102A43]">
        Rental investment breakdown
      </h4>

      <p className="mt-1 text-xs text-slate-500">
        Compare acquisition costs and annual rental income.
      </p>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead className="text-slate-500">
          <tr>
            <th className="px-3 py-3 font-medium">
              Financial metric
            </th>

            <th className="px-3 py-3 text-right font-medium">
              Original
            </th>

            <th className="px-3 py-3 text-right font-medium">
              Adjusted
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {[
            {
              label: "Purchase price",
              original: originalRental.purchasePrice,
              adjusted: adjustedRental.purchasePrice,
            },
            {
              label: "Repair costs",
              original: originalRental.adjustedRepairs,
              adjusted: adjustedRental.adjustedRepairs,
            },
            {
              label: "Closing costs",
              original: originalRental.closingCosts,
              adjusted: adjustedRental.closingCosts,
            },
            {
              label: "Acquisition cost",
              original: originalRental.acquisitionCost,
              adjusted: adjustedRental.acquisitionCost,
            },
            {
              label: "Monthly rent",
              original: originalRental.monthlyRent,
              adjusted: adjustedRental.monthlyRent,
            },
            {
              label: "Annual rent",
              original: originalRental.annualRent,
              adjusted: adjustedRental.annualRent,
            },
            {
              label: "Vacancy allowance",
              original: originalRental.vacancyLoss,
              adjusted: adjustedRental.vacancyLoss,
            },
            {
              label: "Effective income",
              original: originalRental.effectiveIncome,
              adjusted: adjustedRental.effectiveIncome,
            },
            {
              label: "Operating expenses",
              original: originalRental.operatingExpenses,
              adjusted: adjustedRental.operatingExpenses,
            },
            {
              label: "Annual NOI",
              original: originalRental.noi,
              adjusted: adjustedRental.noi,
            },
          ].map((row) => (
            <tr
              key={row.label}
              className={
                row.label === "Annual NOI" ||
                row.label === "Acquisition cost"
                  ? "bg-slate-50 font-semibold"
                  : ""
              }
            >
              <td className="px-3 py-3 text-slate-700">
                {row.label}
              </td>

              <td className="whitespace-nowrap px-3 py-3 text-right text-slate-600">
                {formatCurrency(row.original)}
              </td>

              <td
                className={`whitespace-nowrap px-3 py-3 text-right ${
                  row.original !== row.adjusted
                    ? "font-semibold text-amber-700"
                    : "text-slate-700"
                }`}
              >
                {formatCurrency(row.adjusted)}
              </td>
            </tr>
          ))}

          <tr className="bg-emerald-50 font-bold">
            <td className="px-3 py-3 text-[#102A43]">
              Yield on cost
            </td>

            <td className="px-3 py-3 text-right">
              {formatPercent(originalRental.yieldOnCost)}
            </td>

            <td className="px-3 py-3 text-right text-emerald-700">
              {formatPercent(adjustedRental.yieldOnCost)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
      Yield on cost = Annual net operating income ÷
      Acquisition cost × 100.
    </div>
  </div>
)}
      {/* Financial impact */}

      {(repairIncrease > 0 || incomeDecrease > 0) && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <TrendingDown
            size={19}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <div className="text-sm leading-6 text-amber-900">
            <p className="font-semibold">
              Scenario impact
            </p>

            <p>
              {isFlip ? "Estimated profit" : "Annual NOI"}
              {" "}changes by{" "}
              <strong>
                {formatCurrency(difference)}
              </strong>.
            </p>

            <p>
              {isFlip ? "ROI" : "Yield on cost"} changes
              by{" "}
              <strong>
                {(adjustedReturn - originalReturn).toFixed(2)}
                {" "}percentage points.
              </strong>
            </p>
          </div>
        </div>
      )}

      {adjustedIncome <= 0 && (
        <div className="mt-4 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle
            size={20}
            className="shrink-0"
          />

          <span>
            This scenario produces a non-positive return.
            Review the assumptions before proceeding.
          </span>
        </div>
      )}

      {/* Return comparison chart */}

      <div className="mt-6 rounded-xl border border-slate-200 p-4">
        <h4 className="mb-4 text-sm font-semibold text-[#102A43]">
          {isFlip
            ? "Project ROI comparison (%)"
            : "Yield on cost comparison (%)"}
        </h4>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                unit="%"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

             <Tooltip
  cursor={{ fill: "#F1F5F9" }}
  contentStyle={{
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    fontSize: "13px",
  }}
/>

              <ReferenceLine
                y={0}
                stroke="#94A3B8"
              />

              <Bar
                dataKey="value"
                name={isFlip ? "ROI" : "Yield"}
                unit="%"
                radius={[6, 6, 0, 0]}
                barSize={55}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={
                      index === 0
                        ? "#102A43"
                        : entry.value > 0
                        ? "#047857"
                        : "#DC2626"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-500">
        This simulation changes only the selected property
        analysis. Original listing data and dashboard
        rankings remain unchanged.
      </p>
    </section>
  );
}