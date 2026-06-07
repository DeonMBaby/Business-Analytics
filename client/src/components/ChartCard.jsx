import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

const baseOptions = {
  responsive: true,
  plugins: {
    legend: {
      labels: {
        color: '#334155',
      },
    },
  },
  scales: {
    x: {
      ticks: { color: '#475569' },
      grid: { color: 'rgba(148, 163, 184, 0.15)' },
    },
    y: {
      ticks: { color: '#475569' },
      grid: { color: 'rgba(148, 163, 184, 0.15)' },
    },
  },
};

export default function ChartCard({ title, type, labels, values }) {
  const data = {
    labels,
    datasets: [
      {
        label: title,
        data: values,
        backgroundColor:
          type === 'pie'
            ? ['#0f766e', '#f97316', '#e11d48', '#2563eb', '#eab308']
            : 'rgba(15, 23, 42, 0.82)',
        borderColor: type === 'line' ? '#0f766e' : '#0f172a',
        borderWidth: 2,
        tension: 0.35,
        fill: type === 'line',
      },
    ],
  };

  return (
    <section className="rounded-[2rem] bg-white/85 p-5 shadow-panel backdrop-blur">
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <div className="mt-5 h-[320px]">
        {type === 'bar' && <Bar data={data} options={baseOptions} />}
        {type === 'line' && <Line data={data} options={baseOptions} />}
        {type === 'pie' && (
          <Pie
            data={data}
            options={{
              responsive: true,
              plugins: baseOptions.plugins,
            }}
          />
        )}
      </div>
    </section>
  );
}

