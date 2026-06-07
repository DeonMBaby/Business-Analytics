export default function UploadPanel({ onUpload, uploading }) {
  function handleChange(event) {
    const file = event.target.files?.[0];
    if (file) {
      onUpload(file);
      event.target.value = '';
    }
  }

  return (
    <section className="rounded-[2rem] bg-white/80 p-6 shadow-panel backdrop-blur">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
            CSV Upload
          </p>
          <h2 className="mt-2 text-2xl font-black text-ink">
            Turn raw spreadsheets into a live analytics story
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Upload any CSV file and the backend will parse it, store it in MongoDB,
            infer dimensions, and build charts and KPI summaries automatically.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5">
          {uploading ? 'Uploading...' : 'Upload CSV'}
          <input
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleChange}
            disabled={uploading}
          />
        </label>
      </div>
    </section>
  );
}

