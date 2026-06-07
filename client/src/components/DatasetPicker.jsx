export default function DatasetPicker({ datasets, selectedId, onSelect }) {
  return (
    <section className="rounded-[2rem] bg-slate-950 p-5 text-white shadow-panel">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
            Datasets
          </p>
          <h3 className="mt-1 text-xl font-bold">Recent uploads</h3>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
          {datasets.length} total
        </span>
      </div>
      <div className="mt-4 grid gap-3">
        {datasets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/20 p-4 text-sm text-slate-300">
            No datasets yet. Upload a CSV to get started.
          </div>
        ) : (
          datasets.map((dataset) => (
            <button
              key={dataset._id}
              type="button"
              onClick={() => onSelect(dataset._id)}
              className={`rounded-2xl border p-4 text-left transition ${
                selectedId === dataset._id
                  ? 'border-mint bg-white/10'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="text-sm font-semibold">{dataset.name}</div>
              <div className="mt-1 text-xs text-slate-400">
                {dataset.rowCount} rows
              </div>
            </button>
          ))
        )}
      </div>
    </section>
  );
}

