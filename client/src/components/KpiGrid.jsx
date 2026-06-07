function formatKpiValue(kpi) {
  if (kpi.textual) {
    return kpi.value;
  }

  if (typeof kpi.value === 'number') {
    if (kpi.isCurrency === false) {
      return kpi.value.toLocaleString();
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(kpi.value);
  }

  return kpi.value;
}

const toneMap = {
  mint: 'from-emerald-200 to-emerald-50',
  coral: 'from-rose-200 to-rose-50',
  gold: 'from-amber-200 to-amber-50',
};

export default function KpiGrid({ kpis }) {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className={`rounded-[1.75rem] bg-gradient-to-br ${toneMap[kpi.tone]} p-5 shadow-panel`}
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            {kpi.label}
          </p>
          <div className="mt-3 text-2xl font-black text-ink">
            {formatKpiValue(kpi)}
          </div>
        </div>
      ))}
    </section>
  );
}

