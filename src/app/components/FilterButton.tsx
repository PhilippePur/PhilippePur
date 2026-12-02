import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { C } from "../theme";
import { DEFAULT_FILTERS } from "../data/navigation";
import type { GlobalFilters } from "../types";
import { FILTER_MONTHS, getDateFilterPeriods, getFilterYears, normalizeDateFilters } from "../utils/dateFilters";

export function FilterButton({ filters, onChange, marketplaces, showDateFilters = true, showCustomerYearFilter = false, customerYear = "", onCustomerYearChange }: { filters: GlobalFilters; onChange: (filters: GlobalFilters) => void; marketplaces: string[]; showDateFilters?: boolean; showCustomerYearFilter?: boolean; customerYear?: string; onCustomerYearChange?: (year: string) => void }) {
  const [open, setOpen] = useState(false);
  const toggleMarketplace = (marketplace: string) => onChange({
    ...filters,
    marketplaces: filters.marketplaces.includes(marketplace)
      ? filters.marketplaces.filter(value => value !== marketplace)
      : marketplaces.filter(value => value === marketplace || filters.marketplaces.includes(value)),
  });
  const today = new Date();
  const years = getFilterYears(today);
  const months = FILTER_MONTHS;
  const isDefault = filters.marketplaces.length === 0 && (!showDateFilters || (
    (showCustomerYearFilter ? customerYear === "" : filters.year === DEFAULT_FILTERS.year)
    && filters.months.length === 0
    && filters.periods.length === 0
  ));
  const monthFilterYear = showCustomerYearFilter ? (customerYear || "2024") : filters.year;
  const isMonthDisabled = (month: string) => getDateFilterPeriods({ ...filters, year: monthFilterYear, months: [month], periods: [] }, today).length === 0;
  const availableMonths = months.filter(month => !isMonthDisabled(month));
  // filters.months holds one contiguous range (e.g. Jan–Mar); empty = all months.
  const startMonth = filters.months[0] ?? "";
  const endMonth = filters.months[filters.months.length - 1] ?? "";
  const setMonthRange = (start: string, end: string) => {
    const range = start ? FILTER_MONTHS.slice(FILTER_MONTHS.indexOf(start), Math.max(FILTER_MONTHS.indexOf(start), FILTER_MONTHS.indexOf(end)) + 1) : [];
    const normalized = normalizeDateFilters({ ...filters, year: monthFilterYear, months: range }, today);
    onChange({ ...filters, months: normalized.months });
  };
  const setYear = (year: string) => {
    if (!showCustomerYearFilter) {
      onChange(normalizeDateFilters({ ...filters, year }, today));
      return;
    }
    onCustomerYearChange?.(year);
    const normalized = normalizeDateFilters({ ...filters, year: year || "2024" }, today);
    if (normalized.months.length !== filters.months.length || normalized.months.some((month, index) => month !== filters.months[index])) {
      onChange({ ...filters, months: normalized.months });
    }
  };
  const selectStyle = { background: C.bgPage, color: C.textPrimary, border: `1px solid ${C.border}` };
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
    <div className="relative">
      <div className="relative group inline-flex">
        <Popover.Trigger asChild><button type="button" aria-label="Filter data" className="relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-slate-100" style={{ background: open || !isDefault ? C.red : "transparent", color: open || !isDefault ? "#FFF" : C.slateMid }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>
          {!isDefault && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-white border border-red-600" />}
        </button></Popover.Trigger>
        <span className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1.5 z-[60] text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Filter</span>
      </div>
      {open && <div className="absolute right-0 top-full mt-2 z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 w-72" onClick={event => event.stopPropagation()}>
        <div className="flex items-center justify-between mb-3"><p className="text-xs font-bold text-slate-800">Filter Data</p>{!isDefault && <button className="text-[10px] font-semibold transition-colors" style={{ color: C.red }} onClick={() => { onChange({ ...DEFAULT_FILTERS }); if (showCustomerYearFilter) onCustomerYearChange?.(""); }}>Reset</button>}</div>
        <div className="mb-3"><p className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: C.slateLight }}>Marketplace</p><div className="flex flex-wrap gap-1">{[{ label: "Semua", selected: filters.marketplaces.length === 0, onClick: () => onChange({ ...filters, marketplaces: [] }) }, ...marketplaces.map(marketplace => ({ label: marketplace, selected: filters.marketplaces.includes(marketplace), onClick: () => toggleMarketplace(marketplace) }))].map(option => <button key={option.label} aria-pressed={option.selected} onClick={option.onClick} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all" style={option.selected ? { background: C.red, color: "#FFF" } : { background: C.bgPage, color: C.slateMid, border: `1px solid ${C.border}` }}>{option.label}</button>)}</div></div>
        {showDateFilters && <>
        <div className="mb-3"><p className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: C.slateLight }}>Tahun</p><select aria-label="Tahun filter" value={showCustomerYearFilter ? customerYear : filters.year} onChange={event => setYear(event.target.value)} className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-semibold outline-none cursor-pointer" style={{ background: C.bgPage, color: C.textPrimary, border: `1px solid ${C.border}` }}>{showCustomerYearFilter && <option value="">Semua Tahun</option>}{years.map(year => <option key={year} value={year}>{year}</option>)}</select></div>
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5"><p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: C.slateLight }}>Bulan</p>{filters.months.length > 0 && <button className="text-[10px]" style={{ color: C.slateLight }} onClick={() => setMonthRange("", "")}>Hapus</button>}</div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] font-semibold" style={{ color: C.slateMid }}>Dari
              <select aria-label="Bulan mulai" value={startMonth} onChange={event => setMonthRange(event.target.value, endMonth && FILTER_MONTHS.indexOf(endMonth) >= FILTER_MONTHS.indexOf(event.target.value) ? endMonth : event.target.value)} className="mt-1 w-full px-2.5 py-1.5 rounded-lg text-[11px] font-semibold outline-none cursor-pointer" style={selectStyle}>
                <option value="">Semua bulan</option>
                {availableMonths.map(month => <option key={month} value={month}>{month}</option>)}
              </select>
            </label>
            <label className="text-[10px] font-semibold" style={{ color: C.slateMid }}>Sampai
              <select aria-label="Bulan selesai" value={endMonth} disabled={!startMonth} onChange={event => setMonthRange(startMonth, event.target.value)} className="mt-1 w-full px-2.5 py-1.5 rounded-lg text-[11px] font-semibold outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50" style={selectStyle}>
                {!startMonth && <option value="">—</option>}
                {availableMonths.filter(month => FILTER_MONTHS.indexOf(month) >= FILTER_MONTHS.indexOf(startMonth)).map(month => <option key={month} value={month}>{month}</option>)}
              </select>
            </label>
          </div>
        </div>
        </>}
      </div>}
    </div>
    </Popover.Root>
  );
}
