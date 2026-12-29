"use client";

import { useEffect, useRef, useState } from "react";

import {
  Search,
  Building2,
  TrendingUp,
  Bookmark,
  Sparkles,
  SlidersHorizontal,
  X,
} from "lucide-react";

import Header from "./Header";
import StrategySelector from "./StrategySelector";
import InvestmentGuide from "./InvestmentGuide";
import PropertyCard from "./PropertyCard";
import StressTest from "@/components/property/StressTest";
import ComparisonTable from "@/components/comparison/ComparisonTable";
import properties from "../../../data/properties.json";

import type {
  Property,
  InvestmentStrategy,
} from "@/types/property";

import {
  rankProperties,
} from "@/lib/ranking";

import {
  calculateFlip,
  calculateRental,
} from "@/lib/calculations";

import {
  formatCurrency,
  formatPercent,
} from "@/lib/formatters";
import {
  loadShortlist,
  addToShortlist,
  removeFromShortlist,
} from "@/lib/supabase/shortlist";

export default function Dashboard() {
  const [strategy, setStrategy] =
    useState<InvestmentStrategy>("flip");

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All cities");
  const [maxPrice, setMaxPrice] = useState("");
  const [propertyType, setPropertyType] =
  useState("All types");

const [minReturn, setMinReturn] =
  useState("");

const [sortBy, setSortBy] =
  useState("default");

const propertyTypes = [
  ...new Set(
    properties.map((property) => property.property_type)
  ),
].sort();

  const [shortlist, setShortlist] =
    useState<string[]>([]);

  const [showShortlist, setShowShortlist] =
    useState(false);

  const [selectedProperty, setSelectedProperty] =
    useState<Property | null>(null);

  const [showGuide, setShowGuide] = useState(false);

  const [message, setMessage] = useState("");
  const [shortlistLoading, setShortlistLoading] =
  useState(true);

const [isSaving, setIsSaving] =
  useState(false);

const savingRef = useRef(false);

useEffect(() => {
  let cancelled = false;

  async function initializeShortlist() {
    try {
      const items = await loadShortlist();

      if (!cancelled) {
        setShortlist(
          items.map((item) => item.property_id)
        );
      }
    } catch (error) {
      console.error(
        "Failed to load shortlist:",
        error
      );

      if (!cancelled) {
        setMessage(
          "Could not load your shortlist. Please refresh and try again."
        );
      }
    } finally {
      if (!cancelled) {
        setShortlistLoading(false);
      }
    }
  }

  initializeShortlist();

  return () => {
    cancelled = true;
  };
}, []);

  const cities = [
    ...new Set(properties.map((property) => property.city)),
  ].sort();

  const filteredProperties = properties.filter((property) => {
    const query = search.toLowerCase().trim();

    const matchesSearch =
      property.address.toLowerCase().includes(query) ||
      property.city.toLowerCase().includes(query) ||
      String(property.zip).includes(query);

    const matchesCity =
      city === "All cities" || property.city === city;

    const matchesPrice =
      !maxPrice || property.list_price <= Number(maxPrice);

   const matchesType =
  propertyType === "All types" ||
  property.property_type === propertyType;

const investmentReturn =
  strategy === "flip"
    ? calculateFlip(property)?.roi
    : calculateRental(property)?.yieldOnCost;

const matchesReturn =
  minReturn === "" ||
  (investmentReturn !== undefined &&
    investmentReturn >= Number(minReturn));

return (
  matchesSearch &&
  matchesCity &&
  matchesPrice &&
  matchesType &&
  matchesReturn
);
  });

  const ranked = rankProperties(
    filteredProperties,
    strategy
  );

  const recommended = ranked.slice(0, 3);

  const sortedProperties = [...filteredProperties];

function getReturn(property: Property) {
  return strategy === "flip"
    ? calculateFlip(property)?.roi
    : calculateRental(property)?.yieldOnCost;
}

function getIncome(property: Property) {
  return strategy === "flip"
    ? calculateFlip(property)?.netProfit
    : calculateRental(property)?.noi;
}

if (sortBy === "return") {
  sortedProperties.sort(
    (a, b) =>
      (getReturn(b) ?? -Infinity) -
        (getReturn(a) ?? -Infinity) ||
      a.id.localeCompare(b.id)
  );
}

if (sortBy === "income") {
  sortedProperties.sort(
    (a, b) =>
      (getIncome(b) ?? -Infinity) -
        (getIncome(a) ?? -Infinity) ||
      a.id.localeCompare(b.id)
  );
}

if (sortBy === "price") {
  sortedProperties.sort(
    (a, b) =>
      a.list_price - b.list_price ||
      a.id.localeCompare(b.id)
  );
}

if (sortBy === "repairs") {
  sortedProperties.sort(
    (a, b) =>
      (a.repair_estimate ?? Infinity) -
        (b.repair_estimate ?? Infinity) ||
      a.id.localeCompare(b.id)
  );
}

const displayedProperties = showShortlist
  ? properties.filter((property) =>
      shortlist.includes(property.id)
    )
  : sortedProperties;
  const summaryRanked = showShortlist
  ? rankProperties(displayedProperties, strategy)
  : ranked;
 async function toggleShortlist(id: string) {
  if (
    shortlistLoading ||
    isSaving ||
    savingRef.current
  ) {
    return;
  }

  const isAlreadySaved = shortlist.includes(id);

  if (!isAlreadySaved && shortlist.length >= 3) {
    setMessage(
      "Your shortlist is full. Remove a property to add another."
    );
    return;
  }

  savingRef.current = true;
  setIsSaving(true);

  try {
    if (isAlreadySaved) {
      await removeFromShortlist(id);
    } else {
      await addToShortlist(id);
    }

    const updatedItems = await loadShortlist();

    setShortlist(
      updatedItems.map((item) => item.property_id)
    );

    setMessage(
      isAlreadySaved
        ? "Property removed from shortlist."
        : "Property saved successfully."
    );
  } catch (error) {
    console.error("Shortlist update failed:", error);

    setMessage(
      "Could not confirm your shortlist update. Please refresh and try again."
    );
  } finally {
    savingRef.current = false;
    setIsSaving(false);
  }
}

  function resetFilters() {
  setSearch("");
  setCity("All cities");
  setMaxPrice("");
  setPropertyType("All types");
  setMinReturn("");
  setSortBy("default");
}
  const flip = selectedProperty
    ? calculateFlip(selectedProperty)
    : null;

  const rental = selectedProperty
    ? calculateRental(selectedProperty)
    : null;

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <Header
        shortlistCount={shortlist.length}
        onShortlistClick={() => setShowShortlist(true)}
        onDiscoverClick={() => {
          setShowShortlist(false);
          resetFilters();
        }}
        onGuideClick={() => setShowGuide(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Welcome section */}

        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Investment workspace
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
              {showShortlist
                ? "Your shortlist"
                : "Welcome back, Maya."}
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              {showShortlist
                ? "Review your selected investment opportunities."
                : "Find the three deals worth a closer look."}
            </p>
          </div>

         <StrategySelector
  strategy={strategy}
  onChange={(nextStrategy) => {
    if (nextStrategy !== strategy) {
      setStrategy(nextStrategy);
      setMinReturn("");
    }
  }}
/>
        </section>

        {/* Summary cards */}

        <section className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-4">
          <div className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-center sm:flex-row sm:justify-start sm:gap-4 sm:p-5 sm:text-left">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Building2 size={24} />
            </div>

            <div>
              <p className="text-[11px] leading-4 text-slate-500 sm:text-sm">
                {showShortlist ? "Saved listings" : "Matching listings"}
              </p>

              <p className="text-2xl font-bold text-[#102A43]">
                {displayedProperties.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <TrendingUp size={24} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Eligible opportunities
              </p>

              <p className="text-2xl font-bold text-[#102A43]">
                {summaryRanked.length}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowShortlist(true)}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-emerald-500"
          >
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Bookmark size={24} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Shortlisted
              </p>

              <p className="text-2xl font-bold text-[#102A43]">
                {shortlist.length}
                <span className="text-base text-slate-400">
                  {" "}/ 3
                </span>
              </p>
            </div>
          </button>
        </section>

        {/* Search and filters */}

        {!showShortlist && (
          <section className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                aria-label="Search properties"
                placeholder="Search address, city or ZIP..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <select
              aria-label="Filter by city"
              value={city}
              onChange={(event) =>
                setCity(event.target.value)
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
            >
              <option>All cities</option>

              {cities.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

           <input
  aria-label="Maximum purchase price, up to seven digits"
  type="text"
  inputMode="numeric"
  pattern="[0-9]{0,7}"
  placeholder="Max price ($)"
  title="Enter a maximum price of up to $9,999,999"
  value={maxPrice}
  onChange={(event) => {
    const value = event.target.value;

    if (/^[0-9]{0,7}$/.test(value)) {
      setMaxPrice(value);
    }
  }}
  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
/>

            <button
              onClick={resetFilters}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              <SlidersHorizontal size={16} />
              Reset
            </button>
          </section>
        )}
        {/* Advanced investment filters */}

{!showShortlist && (
  <div className="mt-3 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">

    <div>
      <label
        htmlFor="property-type"
        className="mb-2 block text-xs font-semibold text-slate-600"
      >
        Property type
      </label>

      <select
        id="property-type"
        value={propertyType}
        onChange={(event) =>
          setPropertyType(event.target.value)
        }
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700"
      >
        <option value="All types">All types</option>

        {propertyTypes.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label
        htmlFor="minimum-return"
        className="mb-2 block text-xs font-semibold text-slate-600"
      >
        {strategy === "flip"
          ? "Minimum ROI (%)"
          : "Minimum yield on cost (%)"}
      </label>

      <input
        id="minimum-return"
        type="text"
        inputMode="decimal"
        placeholder="e.g. 10"
        value={minReturn}
        onChange={(event) => {
          const value = event.target.value;

          if (
            value === "" ||
            /^\d{1,3}(\.\d{0,2})?$/.test(value)
          ) {
            setMinReturn(value);
          }
        }}
        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
      />
    </div>

    <div>
      <label
        htmlFor="sort-properties"
        className="mb-2 block text-xs font-semibold text-slate-600"
      >
        Sort inventory by
      </label>

      <select
        id="sort-properties"
        value={sortBy}
        onChange={(event) =>
          setSortBy(event.target.value)
        }
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700"
      >
        <option value="default">
          Default order
        </option>

        <option value="return">
          {strategy === "flip"
            ? "Highest ROI"
            : "Highest yield"}
        </option>

        <option value="income">
          {strategy === "flip"
            ? "Highest estimated profit"
            : "Highest annual NOI"}
        </option>

        <option value="price">
          Lowest purchase price
        </option>

        <option value="repairs">
          Lowest repair cost
        </option>
      </select>
    </div>
  </div>
)}
        {/* Notification */}
        {(shortlistLoading || isSaving) && (
  <div
    role="status"
    className="mt-5 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800"
  >
    <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-blue-700" />

    {shortlistLoading
      ? "Loading your saved properties..."
      : "Updating your shortlist..."}
  </div>
)}

        {message && (
          <div
            role="status"
            className="mt-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {message}

            <button
              aria-label="Dismiss notification"
              onClick={() => setMessage("")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Recommendations */}

        {!showShortlist && (
          <section className="mt-10">
            <div className="flex items-center gap-2">
              <Sparkles
                size={23}
                className="text-emerald-700"
              />

              <h2 className="text-2xl font-bold tracking-tight text-[#102A43]">
                Top opportunities
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              {strategy === "flip"
                ? "Ranked by estimated ROI, then projected profit."
                : "Ranked by yield on cost, then annual operating income."}
            </p>

            <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommended.map((item, index) => (
                <PropertyCard
                  key={item.property.id}
                  property={item.property}
                  strategy={strategy}
                  rank={index + 1}
                  isSaved={shortlist.includes(
                    item.property.id
                  )}
                  onSave={() =>
                    toggleShortlist(item.property.id)
                  }
                  onView={() =>
                    setSelectedProperty(item.property)
                  }
                />
              ))}
            </div>

            {recommended.length === 0 && (
              <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                No eligible opportunities match your criteria.
              </div>
            )}
          </section>
        )}
        {/* Shortlisted investment comparison */}

{showShortlist && displayedProperties.length >= 2 && (
  <ComparisonTable
    properties={displayedProperties}
    strategy={strategy}
    onView={setSelectedProperty}
  />
)}

{showShortlist && displayedProperties.length === 1 && (
  <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5">
    <h3 className="font-semibold text-blue-900">
      Ready to compare?
    </h3>

    <p className="mt-1 text-sm text-blue-700">
      Save at least one more property to compare
      investment returns side by side.
    </p>

    <button
      type="button"
      onClick={() => setShowShortlist(false)}
      className="mt-4 rounded-lg bg-[#102A43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1c4265]"
    >
      Discover more properties
    </button>
  </div>
)}
        {/* Complete inventory */}

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-[#102A43]">
              {showShortlist
                ? "Saved properties"
                : "Explore all properties"}
            </h2>

            <span className="text-sm text-slate-500">
              {displayedProperties.length} properties
            </span>
          </div>

          {showShortlist && (
            <button
              onClick={() => setShowShortlist(false)}
              className="mt-4 text-sm font-semibold text-emerald-700"
            >
              ← Back to Discover
            </button>
          )}

          <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                strategy={strategy}
                isSaved={shortlist.includes(property.id)}
                onSave={() => toggleShortlist(property.id)}
                onView={() => setSelectedProperty(property)}
              />
            ))}
          </div>

          {displayedProperties.length === 0 && (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
              {showShortlist
                ? "Save up to three properties to compare them."
                : "No properties found. Try changing your filters."}
            </div>
          )}
        </section>

        <footer className="mt-16 border-t border-slate-200 py-8 text-center text-xs text-slate-500">
          DealLens · Synthetic property data · Illustrative
          financial estimates
        </footer>
      </main>

      {/* Initial property analysis */}

      {selectedProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Property analysis"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-[#102A43]">
                  {selectedProperty.address}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedProperty.city},{" "}
                  {selectedProperty.state}
                </p>
              </div>

              <button
                aria-label="Close property analysis"
                onClick={() => setSelectedProperty(null)}
                className="rounded-lg bg-slate-100 p-2"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between">
                <span>Purchase price</span>
                <strong>
                  {formatCurrency(selectedProperty.list_price)}
                </strong>
              </div>

              {strategy === "flip" && flip && (
                <>
                  <div className="flex justify-between">
                    <span>Estimated resale value</span>
                    <strong>{formatCurrency(flip.arv)}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Estimated repairs</span>
                    <strong>
                      {formatCurrency(flip.adjustedRepairs)}
                    </strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Gross spread</span>
                    <strong>
                      {formatCurrency(flip.grossSpread)}
                    </strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Selling expenses</span>
                    <strong>
                      {formatCurrency(flip.sellingCosts)}
                    </strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Closing costs</span>
                    <strong>
                      {formatCurrency(flip.closingCosts)}
                    </strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Holding expenses</span>
                    <strong>
                      {formatCurrency(flip.holdingCosts)}
                    </strong>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p>Estimated profit</p>

                    <p className="mt-1 text-3xl font-bold">
                      {formatCurrency(flip.netProfit)}
                    </p>

                    <p className="mt-2 font-semibold">
                      {formatPercent(flip.roi)} ROI
                    </p>
                  </div>
                </>
              )}

              {strategy === "rental" && rental && (
                <>
                  <div className="flex justify-between">
                    <span>Annual rent</span>
                    <strong>
                      {formatCurrency(rental.annualRent)}
                    </strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Vacancy allowance</span>
                    <strong>
                      {formatCurrency(rental.vacancyLoss)}
                    </strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Operating expenses</span>
                    <strong>
                      {formatCurrency(rental.operatingExpenses)}
                    </strong>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p>Annual net operating income</p>

                    <p className="mt-1 text-3xl font-bold">
                      {formatCurrency(rental.noi)}
                    </p>

                    <p className="mt-2 font-semibold">
                      {formatPercent(rental.yieldOnCost)}
                      {" "}yield on cost
                    </p>
                  </div>
                </>
              )}

              {((strategy === "flip" && !flip) ||
                (strategy === "rental" && !rental)) && (
                <p className="rounded-lg bg-amber-50 p-4 text-amber-800">
                  Insufficient financial data for this strategy.
                </p>
              )}

              <p className="text-xs leading-5 text-slate-500">
                Assumes a cash purchase and 2% closing costs.
                Flip estimates include 6% selling expenses and
                six months of holding costs at $500 per month.
                Rental estimates assume 5% vacancy and 35%
                operating expenses on effective income.
              </p>
              <StressTest
  key={`${selectedProperty.id}-${strategy}`}
  property={selectedProperty}
  strategy={strategy}
/>
            </div>
          </div>
        </div>
      )}

      {/* Initial investment guide */}

      {/* Investment Guide */}

{showGuide && (
  <InvestmentGuide
    onClose={() => setShowGuide(false)}
  />
)}
    </div>
  );
}