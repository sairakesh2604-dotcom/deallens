"use client";

import { Hammer, House } from "lucide-react";
import type { InvestmentStrategy } from "@/types/property";

interface StrategySelectorProps {
  strategy: InvestmentStrategy;
  onChange: (strategy: InvestmentStrategy) => void;
}

export default function StrategySelector({
  strategy,
  onChange,
}: StrategySelectorProps) {
  return (
    <div
      role="group"
      aria-label="Investment strategy"
      className="inline-flex rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm"
    >
      <button
        type="button"
        aria-pressed={strategy === "flip"}
        onClick={() => onChange("flip")}
        className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold ${
          strategy === "flip"
            ? "bg-[#102A43] text-white shadow-sm"
            : "text-slate-500 hover:bg-slate-100"
        }`}
      >
        <Hammer size={17} />
        Fix & Flip
      </button>

      <button
        type="button"
        aria-pressed={strategy === "rental"}
        onClick={() => onChange("rental")}
        className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold ${
          strategy === "rental"
            ? "bg-[#102A43] text-white shadow-sm"
            : "text-slate-500 hover:bg-slate-100"
        }`}
      >
        <House size={17} />
        Buy & Hold
      </button>
    </div>
  );
}