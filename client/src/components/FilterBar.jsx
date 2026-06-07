export default function FilterBar({ filters, options, onChange, onReset, onExport, exporting }) {
  return (
    <section className="rounded-[2rem] bg-white/85 p-5 shadow-panel backdrop-blur">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="grid flex-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-sm font-medium text-slate-600">
            Start Date
            <input
              type="date"
              value={filters.startDate}
              min={options.minDate || undefined}
              max={options.maxDate || undefined}
              onChange={(event) => onChange('startDate', event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0"
            />
          </label>
          <label className="text-sm font-medium text-slate-600">
            End Date
            <input
              type="date"
              value={filters.endDate}
              min={options.minDate || undefined}
              max={options.maxDate || undefined}
              onChange={(event) => onChange('endDate', event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0"
            />
          </label>
          <label className="text-sm font-medium text-slate-600">
            Category
            <select
              value={filters.category}
              onChange={(event) => onChange('category', event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
            >
              <option value="">All categories</option>
              {options.categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-600">
            Region
            <select
              value={filters.region}
              onChange={(event) => onChange('region', event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
            >
              <option value="">All regions</option>
              {options.regions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700"
          >
            Reset Filters
          </button>
          <button
            type="button"
            onClick={onExport}
            disabled={exporting}
            className="rounded-full bg-coral px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {exporting ? 'Generating PDF...' : 'Export PDF'}
          </button>
        </div>
      </div>
    </section>
  );
}

