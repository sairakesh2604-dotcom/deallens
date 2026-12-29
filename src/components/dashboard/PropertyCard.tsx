"use client";

import { useState } from "react";
import Image from "next/image";

import {
  BedDouble,
  Bath,
  Maximize2,
  Bookmark,
  ArrowUpRight,
  MapPin,
  House,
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

import {
  formatCurrency,
  formatPercent,
  formatNumber,
} from "@/lib/formatters";

interface PropertyCardProps {
  property: Property;
  strategy: InvestmentStrategy;
  rank?: number;
  isSaved: boolean;
  onSave: () => void;
  onView: () => void;
}

export default function PropertyCard({
  property,
  strategy,
  rank,
  isSaved,
  onSave,
  onView,
}: PropertyCardProps) {
  const [imageError, setImageError] = useState(false);

  const flip = calculateFlip(property);
  const rental = calculateRental(property);

  const isFlip = strategy === "flip";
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

  const returnValue = isFlip
    ? flip?.roi
    : rental?.yieldOnCost;

  const income = isFlip
    ? flip?.netProfit
    : rental?.noi;

  const numericId =
    Number(property.id.replace(/\D/g, "")) || 1;

  const imageNumber = ((numericId - 1) % 6) + 1;

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

      {/* Property image */}

      <div className="relative h-48 overflow-hidden bg-slate-100">
        {!imageError ? (
          <Image
            src={`/images/house-${imageNumber}.jpg`}
            alt="Illustrative residential property"
            fill
            loading={rank ? "eager" : "lazy"}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-slate-100">
            <House size={60} className="text-slate-300" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        {rank ? (
          <div className="absolute left-4 top-4 rounded-lg bg-[#102A43] px-3 py-1.5 text-xs font-semibold text-white">
            #{rank} Recommended
          </div>
        ) : (
          <div className="absolute left-4 top-4 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700">
            {property.status}
          </div>
        )}

        <button
          onClick={onSave}
          aria-label={
            isSaved
              ? "Remove from shortlist"
              : "Add to shortlist"
          }
          aria-pressed={isSaved}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm hover:bg-emerald-50"
        >
          <Bookmark
            size={19}
            className={
              isSaved
                ? "fill-emerald-600 text-emerald-600"
                : "text-slate-700"
            }
          />
        </button>

        <span className="absolute bottom-3 right-4 text-[10px] text-white">
          Illustrative image
        </span>
      </div>

      {/* Property details */}

      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-bold tracking-tight text-[#102A43]">
            {formatCurrency(property.list_price)}
          </h3>

          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
            {property.property_type}
          </span>
        </div>

        <p className="mt-3 font-semibold text-slate-800">
          {property.address}
        </p>

        <div className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <MapPin size={14} />
          {property.city}, {property.state} {property.zip}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <BedDouble size={16} />
            {property.beds} Beds
          </span>

          <span className="flex items-center gap-1.5">
            <Bath size={16} />
            {property.baths} Baths
          </span>

          <span className="flex items-center gap-1.5">
            <Maximize2 size={15} />
            {formatNumber(property.sqft)} sqft
          </span>
        </div>

        {/* Investment metrics */}

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {isFlip ? "Estimated ROI" : "Yield on cost"}
            </p>

            <p
              className={`mt-1 text-xl font-bold ${
                returnValue === undefined
                  ? "text-slate-500"
                  : returnValue > 0
                  ? "text-emerald-700"
                  : "text-red-600"
              }`}
            >
              {returnValue !== undefined
                ? formatPercent(returnValue)
                : "N/A"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              {isFlip ? "Est. profit" : "Annual NOI"}
            </p>

            <p className="mt-1 text-xl font-bold text-[#102A43]">
              {income !== undefined
                ? formatCurrency(income)
                : "N/A"}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-slate-500">
            {isFlip ? "Est. repairs" : "Monthly rent"}
          </span>

          <span className="font-semibold text-slate-700">
            {isFlip
              ? property.repair_estimate !== null
                ? formatCurrency(property.repair_estimate)
                : "Unknown"
              : property.rent_estimate_monthly !== null
              ? formatCurrency(property.rent_estimate_monthly)
              : "Unknown"}
          </span>
        </div>

{rank && (
  <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3.5">
    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
      Why this deal?
    </h4>

    <p className="mt-2 text-xs leading-5 text-emerald-900">
      {isFlip && flip && stressedFlip
        ? `Ranked #${rank} with ${formatPercent(
            flip.roi
          )} estimated ROI. With a 20% repair overrun, projected profit is ${formatCurrency(
            stressedFlip.netProfit
          )}.`
        : !isFlip && rental && stressedRental
        ? `Ranked #${rank} with ${formatPercent(
            rental.yieldOnCost
          )} yield on cost. With a 20% repair overrun, estimated yield is ${formatPercent(
            stressedRental.yieldOnCost
          )}.`
        : "Review the financial breakdown for details."}
    </p>
  </div>
)}
<button
         onClick={onView}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-[#102A43] hover:border-[#102A43] hover:bg-[#102A43] hover:text-white"
        >
          View analysis
          <ArrowUpRight size={17} />
        </button>
      </div>
    </article>
  );
}