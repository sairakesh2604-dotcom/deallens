"use client";

import { useEffect, useRef } from "react";

import {
  BookOpen,
  X,
  ChevronDown,
  House,
  Calculator,
  TrendingUp,
  Wallet,
  Building2,
  ChartNoAxesCombined,
  ShieldCheck,
  Target,
  SlidersHorizontal,
  AlertTriangle,
  Trophy,
} from "lucide-react";

import {
  calculateFlip,
  calculateRental,
  DEFAULT_ASSUMPTIONS,
} from "@/lib/calculations";

import {
  formatCurrency,
  formatPercent,
} from "@/lib/formatters";

import properties from "../../../data/properties.json";

interface InvestmentGuideProps {
  onClose: () => void;
}

export default function InvestmentGuide({
  onClose,
}: InvestmentGuideProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, []);

  const property = properties.find(
    (item) => item.id === "P001"
  );

  const flip = property ? calculateFlip(property) : null;

  const rental = property
    ? calculateRental(property)
    : null;

  const stressedFlip = property
    ? calculateFlip(property, {
        ...DEFAULT_ASSUMPTIONS,
        repairIncreasePercent: 20,
      })
    : null;

  const money = (value: number | null | undefined) =>
    value == null ? "N/A" : formatCurrency(value);

  const percent = (value: number | null | undefined) =>
    value == null ? "N/A" : formatPercent(value);

  const sections = [
    {
      icon: House,
      title: "Investment strategies",
      description:
        "Understand the two investment approaches supported by DealLens.",

      content: (
        <div className="space-y-4">
          <div className="rounded-xl bg-blue-50 p-4">
            <h4 className="font-semibold text-blue-900">
              Fix & Flip
            </h4>

            <p className="mt-2 text-sm leading-6 text-blue-800">
              Purchase a property, renovate it and resell
              it for a potential profit. Investors focus
              on renovation costs, resale value, holding
              expenses and project ROI.
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <h4 className="font-semibold text-emerald-900">
              Buy & Hold
            </h4>

            <p className="mt-2 text-sm leading-6 text-emerald-800">
              Purchase and retain a property to generate
              recurring rental income. Investors focus on
              rent, vacancy, operating expenses and yield
              on cost.
            </p>
          </div>

          <p>
            A property that performs well as a flip may
            produce a lower rental return. Switch strategies
            to evaluate both possibilities.
          </p>
        </div>
      ),
    },

    {
      icon: Building2,
      title: "After-repair value (ARV)",
      description:
        "What could the property be worth after renovation?",

      content: (
        <div className="space-y-3">
          <p>
            ARV is the estimated market value of a property
            after planned repairs and improvements are
            completed.
          </p>

          <div className="rounded-xl bg-slate-100 p-4">
            <p>Purchase price: {money(property?.list_price)}</p>

            <p>
              Estimated repairs: {money(property?.repair_estimate)}
            </p>

            <p className="mt-2 font-bold text-emerald-700">
              Estimated ARV: {money(property?.arv_estimate)}
            </p>
          </div>

          <p>
            ARV depends on market conditions and comparable
            renovated properties. It is an estimate and
            does not guarantee a future selling price.
          </p>
        </div>
      ),
    },

    {
      icon: Wallet,
      title: "Gross spread vs. estimated profit",
      description:
        "Understand why the initial price difference is not your final profit.",

      content: (
        <div className="space-y-4">
          <p>
            Gross spread measures the difference between
            estimated resale value and the combined
            purchase and renovation costs.
          </p>

          <div className="rounded-xl bg-slate-100 p-4">
            <p className="font-semibold">
              Gross spread = ARV − Purchase price − Repairs
            </p>

            <p className="mt-2">
              {money(flip?.arv)} −{" "}
              {money(flip?.purchasePrice)} −{" "}
              {money(flip?.adjustedRepairs)}
            </p>

            <p className="mt-2 text-lg font-bold text-[#102A43]">
              {money(flip?.grossSpread)}
            </p>
          </div>

          <p>
            Estimated profit also deducts the modeled
            costs associated with buying, holding and
            selling the property.
          </p>

          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            {[
              {
                label: "Gross spread",
                value: flip?.grossSpread,
              },
              {
                label: "Selling expenses",
                value: flip ? -flip.sellingCosts : null,
              },
              {
                label: "Closing costs",
                value: flip ? -flip.closingCosts : null,
              },
              {
                label: "Holding expenses",
                value: flip ? -flip.holdingCosts : null,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex justify-between gap-4"
              >
                <span>{item.label}</span>
                <strong>{money(item.value)}</strong>
              </div>
            ))}

            <div className="flex justify-between gap-4 border-t border-slate-200 pt-3 font-bold text-emerald-700">
              <span>Estimated profit</span>
              <span>{money(flip?.netProfit)}</span>
            </div>
          </div>
        </div>
      ),
    },

    {
      icon: TrendingUp,
      title: "Return on investment (ROI)",
      description:
        "How much projected profit does each invested dollar generate?",

      content: (
        <div className="space-y-3">
          <p>
            Project ROI measures estimated profit relative
            to the capital invested in purchasing,
            renovating and holding a property.
          </p>

          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="font-semibold">
              ROI = Estimated profit ÷ Total investment × 100
            </p>

            <p className="mt-2">
              {money(flip?.netProfit)} ÷{" "}
              {money(flip?.totalInvestment)} × 100
            </p>

            <p className="mt-2 text-xl font-bold text-emerald-700">
              {percent(flip?.roi)}
            </p>
          </div>

          <p>
            A higher ROI indicates a higher modeled return
            relative to invested capital. DealLens reports
            project ROI without annualizing it.
          </p>
        </div>
      ),
    },

    {
      icon: Calculator,
      title: "Gross rental yield",
      description:
        "Estimate annual rental income relative to purchase price.",

      content: (
        <div className="space-y-3">
          <p>
            Gross rental yield provides a quick comparison
            of rental income before accounting for vacancy,
            repairs and operating expenses.
          </p>

          <div className="rounded-xl bg-slate-100 p-4">
            <p className="font-semibold">
              Gross yield = Annual rent ÷ Purchase price × 100
            </p>

            <p className="mt-2">
              Monthly rent: {money(rental?.monthlyRent)}
            </p>

            <p>
              Annual rent: {money(rental?.annualRent)}
            </p>

            <p className="mt-2 font-bold text-emerald-700">
              Gross rental yield: {percent(rental?.grossYield)}
            </p>
          </div>
        </div>
      ),
    },

    {
      icon: ChartNoAxesCombined,
      title: "Net operating income (NOI)",
      description:
        "Understand the annual income remaining after operating expenses.",

      content: (
        <div className="space-y-3">
          <p>
            NOI estimates annual rental income after
            vacancy and recurring operating expenses,
            before financing and income taxes.
          </p>

          <div className="space-y-3 rounded-xl bg-slate-100 p-4">
            {[
              {
                label: "Annual rent",
                value: rental?.annualRent,
              },
              {
                label: "Vacancy allowance",
                value: rental ? -rental.vacancyLoss : null,
              },
              {
                label: "Effective income",
                value: rental?.effectiveIncome,
              },
              {
                label: "Operating expenses",
                value: rental
                  ? -rental.operatingExpenses
                  : null,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex justify-between gap-4"
              >
                <span>{item.label}</span>
                <strong>{money(item.value)}</strong>
              </div>
            ))}

            <div className="flex justify-between gap-4 border-t border-slate-300 pt-3 font-bold text-emerald-700">
              <span>Annual NOI</span>
              <span>{money(rental?.noi)}</span>
            </div>
          </div>

          <p>
            Operating expenses may include property taxes,
            maintenance, insurance and management.
            DealLens uses a simplified percentage estimate.
          </p>
        </div>
      ),
    },

    {
      icon: Target,
      title: "Yield on cost vs. capitalization rate",
      description:
        "Understand why DealLens uses yield on cost for rental rankings.",

      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-[#102A43]">
              Yield on cost
            </h4>

            <p className="mt-2">
              Measures annual NOI relative to the total
              modeled cost of purchasing and renovating
              the property.
            </p>

            <div className="mt-3 rounded-xl bg-emerald-50 p-4">
              <p className="font-semibold">
                Yield on cost = NOI ÷ Acquisition cost × 100
              </p>

              <p className="mt-2">
                {money(rental?.noi)} ÷{" "}
                {money(rental?.acquisitionCost)} × 100
              </p>

              <p className="mt-2 text-xl font-bold text-emerald-700">
                {percent(rental?.yieldOnCost)}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-[#102A43]">
              Capitalization rate
            </h4>

            <p className="mt-2">
              Cap rate measures annual NOI relative to
              the property&apos;s market value.
            </p>

            <p className="mt-2 rounded-xl bg-slate-100 p-4 font-semibold">
              Cap rate = Annual NOI ÷ Market value × 100
            </p>
          </div>

          <p>
            DealLens prioritizes yield on cost because
            the supplied properties require different
            renovation budgets. Cap rate is included here
            for educational context.
          </p>
        </div>
      ),
    },

    {
      icon: ShieldCheck,
      title: "Break-even resale price",
      description:
        "What selling price would cover the modeled investment costs?",

      content: (
        <div className="space-y-3">
          <p>
            The break-even resale price is the selling
            price at which estimated profit reaches zero.
          </p>

          <div className="rounded-xl bg-slate-100 p-4">
            <p className="font-semibold">
              Break-even price = Total investment ÷
              (1 − Selling expense rate)
            </p>

            <p className="mt-2">
              {money(flip?.totalInvestment)} ÷{" "}
              {(
                1 -
                DEFAULT_ASSUMPTIONS.sellingCostPercent / 100
              ).toFixed(2)}
            </p>

            <p className="mt-2 text-xl font-bold text-[#102A43]">
              {money(flip?.breakEvenArv)}
            </p>
          </div>

          <p>
            A resale price below this amount would produce
            a loss under the current assumptions.
          </p>
        </div>
      ),
    },

    {
      icon: Trophy,
      title: "How DealLens ranks properties",
      description:
        "Explore the rules behind our recommendations.",

      content: (
        <div className="space-y-4">
          <div className="rounded-xl bg-blue-50 p-4">
            <h4 className="font-semibold text-blue-900">
              Fix & Flip ranking
            </h4>

            <ol className="mt-2 list-decimal space-y-1 pl-5 text-blue-800">
              <li>Highest estimated project ROI.</li>
              <li>Highest projected profit for equal ROI.</li>
              <li>Property ID for remaining ties.</li>
            </ol>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <h4 className="font-semibold text-emerald-900">
              Buy & Hold ranking
            </h4>

            <ol className="mt-2 list-decimal space-y-1 pl-5 text-emerald-800">
              <li>Highest yield on cost.</li>
              <li>Highest annual NOI for equal yields.</li>
              <li>Property ID for remaining ties.</li>
            </ol>
          </div>

          <h4 className="font-semibold text-[#102A43]">
            Eligibility requirements
          </h4>

          <ul className="list-disc space-y-2 pl-5">
            <li>Property must be New or Active.</li>
            <li>Required estimates must be available.</li>
            <li>Purchase price must be positive.</li>
            <li>Modeled return must be positive.</li>
          </ul>

          <p>
            Up to three eligible properties are recommended.
            Other listings remain available for exploration.
          </p>
        </div>
      ),
    },

    {
      icon: SlidersHorizontal,
      title: "Financial assumptions",
      description:
        "Review the default values behind our calculations.",

      content: (
        <div className="space-y-4">
          <div className="space-y-3 rounded-xl bg-slate-100 p-4">
            {[
              {
                label: "Selling expenses",
                value:
                  DEFAULT_ASSUMPTIONS.sellingCostPercent +
                  "%",
              },
              {
                label: "Purchase closing costs",
                value:
                  DEFAULT_ASSUMPTIONS.closingCostPercent +
                  "%",
              },
              {
                label: "Holding period",
                value:
                  DEFAULT_ASSUMPTIONS.holdingMonths +
                  " months",
              },
              {
                label: "Monthly holding cost",
                value: money(
                  DEFAULT_ASSUMPTIONS.monthlyHoldingCost
                ),
              },
              {
                label: "Rental vacancy",
                value:
                  DEFAULT_ASSUMPTIONS.vacancyPercent + "%",
              },
              {
                label: "Operating expenses",
                value:
                  DEFAULT_ASSUMPTIONS.operatingExpensePercent +
                  "%",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex justify-between gap-4"
              >
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>

          <p>
            Selling costs apply to resale value. Closing
            costs apply to purchase price. Operating expenses
            apply to rental income after vacancy.
          </p>

          <p>
            These assumptions are illustrative. The model
            assumes cash purchases and excludes financing,
            income taxes and rental renovation-period
            carrying expenses.
          </p>
        </div>
      ),
    },

    {
      icon: AlertTriangle,
      title: "Investment risks and stress testing",
      description:
        "Understand what happens when estimates change.",

      content: (
        <div className="space-y-4">
          <ul className="list-disc space-y-2 pl-5">
            <li>Renovation expenses may exceed estimates.</li>
            <li>Resale values may decline.</li>
            <li>Rental income may be lower than expected.</li>
            <li>Vacancy may last longer than anticipated.</li>
            <li>Unexpected delays can increase holding costs.</li>
          </ul>

          <div className="rounded-xl bg-amber-50 p-4">
            <h4 className="font-semibold text-amber-900">
              Example: 20% repair cost increase
            </h4>

            <div className="mt-3 space-y-2 text-amber-900">
              <p>
                Original profit:{" "}
                <strong>{money(flip?.netProfit)}</strong>
              </p>

              <p>
                Adjusted profit:{" "}
                <strong>
                  {money(stressedFlip?.netProfit)}
                </strong>
              </p>

              <p>
                Profit reduction:{" "}
                <strong>
                  {money(
                    flip && stressedFlip
                      ? flip.netProfit -
                        stressedFlip.netProfit
                      : null
                  )}
                </strong>
              </p>
            </div>
          </div>

          <p>
            Open any property&apos;s analysis and use the
            What if? sliders to explore adverse scenarios.
            Simulations are temporary and do not modify
            the original listing data.
          </p>
        </div>
      ),
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="investment-guide-title"
      onCancel={onClose}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[94%] max-w-3xl overflow-y-auto rounded-2xl bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/60"
    >
      {/* Sticky heading */}

      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <BookOpen size={24} />
          </div>

          <div>
            <h2
              id="investment-guide-title"
              className="text-xl font-bold tracking-tight text-[#102A43] sm:text-2xl"
            >
              Investment Guide
            </h2>

            <p className="mt-1 hidden text-sm text-slate-500 sm:block">
              Understand the numbers behind every deal.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close investment guide"
          className="rounded-xl bg-slate-100 p-2.5 text-slate-600 hover:bg-slate-200"
        >
          <X size={21} />
        </button>
      </div>

      {/* Guide content */}

      <div className="p-5 sm:p-7">

        <div className="mb-6 rounded-2xl bg-[#102A43] p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Learn with DealLens
          </p>

          <h3 className="mt-2 text-xl font-bold">
            Make informed investment decisions.
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-300">
            Explore investment strategies, financial
            formulas and potential risks using a worked
            example from our synthetic property dataset.
          </p>

          {property && (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/10 p-4">
              <p className="text-xs text-slate-300">
                Example property
              </p>

              <p className="mt-1 font-semibold">
                {property.address}, {property.city},{" "}
                {property.state}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-300">
                    Purchase price
                  </p>

                  <p className="mt-1 font-bold">
                    {money(property.list_price)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-300">
                    Estimated repairs
                  </p>

                  <p className="mt-1 font-bold">
                    {money(property.repair_estimate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-300">
                    Estimated ARV
                  </p>

                  <p className="mt-1 font-bold">
                    {money(property.arv_estimate)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {sections.map((section, index) => {
            const Icon = section.icon;

            return (
              <details
                key={section.title}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white open:border-emerald-300"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
                  <div className="shrink-0 rounded-lg bg-slate-100 p-2 text-slate-600 group-open:bg-emerald-50 group-open:text-emerald-700">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#102A43] sm:text-base">
                      {index + 1}. {section.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {section.description}
                    </p>
                  </div>

                  <ChevronDown
                    size={19}
                    className="shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                  />
                </summary>

                <div className="border-t border-slate-100 p-4 text-sm leading-6 text-slate-600 sm:p-5">
                  {section.content}
                </div>
              </details>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs leading-5 text-slate-500">
            All property data is synthetic. Financial
            figures are illustrative estimates and are
            rounded for display. DealLens is an educational
            screening tool. Verify assumptions independently
            before making an investment decision.
          </p>
        </div>
      </div>
    </dialog>
  );
}