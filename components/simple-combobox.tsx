"use client";

import { useMemo, useState } from "react";

type SimpleComboboxProps = {
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
};

export function SimpleCombobox({
  label,
  value,
  options,
  placeholder,
  onChange,
}: SimpleComboboxProps) {
  const [open, setOpen] = useState(false);

  const filteredOptions = useMemo(() => {
    const search = value.trim().toLowerCase();

    if (!search) return options.slice(0, 30);

    return options
      .filter((option) => option.toLowerCase().includes(search))
      .slice(0, 30);
  }, [options, value]);

  return (
    <div className="relative space-y-2">
      <label className="text-sm font-medium text-sky-200/80">{label}</label>

      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onBlur={() => {
          setTimeout(() => setOpen(false), 150);
        }}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30"
      />

      {open && filteredOptions.length > 0 && (
        <div className="absolute z-50 max-h-64 w-full overflow-y-auto rounded-xl border border-sky-400/30 bg-slate-950 shadow-2xl shadow-sky-950/40">
          {filteredOptions.map((option) => (
            <button
              key={option}
              type="button"
              onMouseDown={() => {
                onChange(option);
                setOpen(false);
              }}
              className="block w-full px-4 py-3 text-left text-sm font-medium text-slate-200 transition hover:bg-sky-500/20 hover:text-sky-200"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
