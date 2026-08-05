"use client";

import { KeyRound } from "lucide-react";

export default function AlgorithmSelector({
  config,
  onChange,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-white px-3 py-2">
      <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-green-700">
        <KeyRound size={13} />
        Learning cipher
      </span>

      <select
        value={config.algorithm}
        onChange={(event) =>
          onChange({
            ...config,
            algorithm: event.target.value,
          })
        }
        className="h-8 rounded-lg border border-green-200 bg-green-50 px-2 text-xs font-bold text-green-800 outline-none"
      >
        <option value="caesar">Caesar</option>
        <option value="vigenere">Vigenère</option>
      </select>

      {config.algorithm === "caesar" ? (
        <label className="flex items-center gap-1.5 text-xs text-slate-500">
          Shift
          <input
            type="number"
            min="1"
            max="25"
            value={config.shift}
            onChange={(event) =>
              onChange({
                ...config,
                shift: Math.max(1, Math.min(25, Number(event.target.value) || 1)),
              })
            }
            className="h-8 w-14 rounded-lg border border-slate-200 px-2 text-center font-bold text-slate-800 outline-none focus:border-green-500"
          />
        </label>
      ) : (
        <label className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
          Key
          <input
            value={config.keyword}
            maxLength={12}
            onChange={(event) =>
              onChange({
                ...config,
                keyword: event.target.value.toUpperCase().replace(/[^A-Z]/g, ""),
              })
            }
            className="h-8 w-24 rounded-lg border border-slate-200 px-2 font-mono font-bold text-slate-800 outline-none focus:border-green-500"
          />
        </label>
      )}

      <span className="ml-auto hidden text-[10px] font-semibold text-amber-600 sm:block">
        Educational simulation
      </span>
    </div>
  );
}
