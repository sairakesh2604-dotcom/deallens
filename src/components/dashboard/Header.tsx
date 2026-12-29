"use client";

import {
  Bookmark,
  BookOpen,
  ChartNoAxesCombined,
} from "lucide-react";

interface HeaderProps {
  shortlistCount: number;
  onShortlistClick: () => void;
  onGuideClick: () => void;
  onDiscoverClick: () => void;
}

export default function Header({
  shortlistCount,
  onShortlistClick,
  onGuideClick,
  onDiscoverClick,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <button
          onClick={onDiscoverClick}
          className="flex items-center gap-2"
          aria-label="DealLens home"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102A43] text-emerald-400">
            <ChartNoAxesCombined size={25} />
          </div>

          <span className="text-xl font-bold tracking-tight text-[#102A43] sm:text-2xl">
            Deal<span className="text-emerald-700">Lens</span>
          </span>
        </button>

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-2 sm:gap-6"
        >
          <button
            onClick={onDiscoverClick}
            className="hidden text-sm font-semibold text-slate-700 hover:text-emerald-700 md:block"
          >
            Discover
          </button>

          <button
            onClick={onGuideClick}
            aria-label="Investment Guide"
            className="flex items-center gap-2 rounded-lg p-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <BookOpen size={19} />
            <span className="hidden sm:inline">
              Investment Guide
            </span>
          </button>

          <button
            onClick={onShortlistClick}
            className="flex items-center gap-2 rounded-xl bg-[#102A43] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#1c4265] sm:px-4"
          >
            <Bookmark size={17} />

            <span className="hidden sm:inline">
              Shortlist
            </span>

            <span
              aria-label={`${shortlistCount} shortlisted properties`}
              className="rounded-md bg-white/15 px-2 py-0.5 text-xs"
            >
              {shortlistCount}/3
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}