"use client";

import { Search } from "lucide-react";
import * as React from "react";
import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

type Group = {
  title: string;
  icon: string;
  description: string;
  systems: string[];
};

/**
 * Categorised, searchable EHR/PM/clearinghouse directory.
 *
 * Every platform name is rendered in the DOM (no results are removed from the
 * markup), so search engines still see the full list. Filtering only hides rows
 * visually with `hidden`.
 */
export function PlatformDirectory({ groups }: { groups: Group[] }) {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();

  const matches = (system: string) => q === "" || system.toLowerCase().includes(q);
  const visibleCount = groups.reduce((sum, group) => sum + group.systems.filter(matches).length, 0);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search platforms</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for your EHR or clearinghouse…"
            className="h-10 w-full rounded-full border border-line bg-paper pl-9 pr-4 text-[0.84rem] text-heading placeholder:text-faint focus:border-evergreen focus:outline-none"
          />
        </label>
        <p aria-live="polite" className="text-[0.78rem] text-faint">
          {visibleCount} platform{visibleCount === 1 ? "" : "s"} shown
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {groups.map((group) => {
          const systems = group.systems.filter(matches);
          return (
            <div
              key={group.title}
              className={cn(
                "h-full rounded-2xl border border-line bg-paper p-6",
                systems.length === 0 && "hidden",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-mint/60 text-pine">
                  <Icon name={group.icon} className="size-4.5" strokeWidth={1.8} />
                </span>
                <span className="rounded-full bg-sage px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-pine">
                  {systems.length} of {group.systems.length}
                </span>
              </div>
              <h2 className="mt-4 text-[1.02rem] font-semibold text-heading">{group.title}</h2>
              <p className="mt-1.5 text-[0.84rem] leading-relaxed text-muted">{group.description}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {group.systems.map((system) => (
                  <li
                    key={system}
                    className={cn(
                      "rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[0.74rem] font-medium text-heading/75",
                      !matches(system) && "hidden",
                    )}
                  >
                    {system}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {visibleCount === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line p-6 text-center text-[0.86rem] text-muted">
          We did not find that platform in this list. Ask us during the billing review — we adapt to most major
          systems.
        </p>
      ) : null}
    </div>
  );
}
