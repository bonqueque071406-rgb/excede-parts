"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { clsx } from "clsx";

interface Props {
  manufacturer: string;
  onManufacturerChange: (m: string) => void;
}

export function PartSearchFilters({ manufacturer, onManufacturerChange }: Props) {
  const { data } = useQuery({
    queryKey: ["manufacturers"],
    queryFn: () => api.get("/api/parts/manufacturers").then((r) => r.data),
    staleTime: 10 * 60 * 1000,
  });

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-xs font-semibold text-steel-500 uppercase tracking-wide mb-2">
          Manufacturer
        </h3>
        <div className="space-y-1">
          <button
            onClick={() => onManufacturerChange("")}
            className={clsx(
              "w-full text-left text-sm px-2 py-1.5 rounded transition-colors",
              !manufacturer
                ? "bg-brand-50 text-brand-700 font-medium"
                : "text-steel-600 hover:bg-steel-50"
            )}
          >
            All manufacturers
          </button>
          {data?.data?.map((mfg: string) => (
            <button
              key={mfg}
              onClick={() => onManufacturerChange(mfg === manufacturer ? "" : mfg)}
              className={clsx(
                "w-full text-left text-sm px-2 py-1.5 rounded transition-colors truncate",
                manufacturer === mfg
                  ? "bg-brand-50 text-brand-700 font-medium"
                  : "text-steel-600 hover:bg-steel-50"
              )}
            >
              {mfg}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
