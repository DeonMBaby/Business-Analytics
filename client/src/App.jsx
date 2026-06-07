import { useEffect, useState } from 'react';
import ChartCard from './components/ChartCard';
import DatasetPicker from './components/DatasetPicker';
import FilterBar from './components/FilterBar';
import KpiGrid from './components/KpiGrid';
import UploadPanel from './components/UploadPanel';
import {
  downloadReport,
  fetchAnalytics,
  fetchDatasets,
  uploadDataset,
} from './services/api';

const defaultFilters = {
  startDate: '',
  endDate: '',
  category: '',
  region: '',
};

function getErrorMessage(error, fallbackMessage) {
  return error.response?.data?.message || fallbackMessage;
}

export default function App() {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDatasets();
  }, []);

  useEffect(() => {
    if (selectedDatasetId) {
      loadAnalytics(selectedDatasetId, filters);
      return;
    }

    setAnalytics(null);
  }, [selectedDatasetId, filters]);

  async function loadDatasets() {
    try {
      const datasetList = await fetchDatasets();
      setDatasets(datasetList);

      if (!selectedDatasetId && datasetList[0]?._id) {
        setSelectedDatasetId(datasetList[0]._id);
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load datasets.'));
    }
  }

  async function loadAnalytics(datasetId, nextFilters) {
    try {
      setLoading(true);
      setError('');
      const analyticsSnapshot = await fetchAnalytics(datasetId, nextFilters);
      setAnalytics(analyticsSnapshot);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load analytics.'));
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(file) {
    try {
      setUploading(true);
      setError('');
      const response = await uploadDataset(file);
      await loadDatasets();
      setFilters(defaultFilters);
      setSelectedDatasetId(response.dataset._id);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Upload failed.'));
    } finally {
      setUploading(false);
    }
  }

  function handleFilterChange(name, value) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  }

  async function handleExport() {
    if (!selectedDatasetId) {
      return;
    }

    try {
      setExporting(true);
      const pdfBlob = await downloadReport(selectedDatasetId, filters);
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${analytics?.dataset?.name || 'dashboard'}_report.pdf`;
      link.click();
      URL.revokeObjectURL(downloadUrl);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'PDF export failed.'));
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="min-h-screen bg-hero-mesh px-4 py-8 text-ink md:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-3">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-slate-600">
            MERN Business Analytics Dashboard
          </p>
          <h1 className="max-w-4xl text-4xl font-black leading-tight md:text-6xl">
            Upload any CSV and explore the numbers through a polished analytics workspace.
          </h1>
        </header>

        <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <DatasetPicker
              datasets={datasets}
              selectedId={selectedDatasetId}
              onSelect={setSelectedDatasetId}
            />
          </div>

          <div className="flex flex-col gap-6">
            <UploadPanel onUpload={handleUpload} uploading={uploading} />

            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            {selectedDatasetId && analytics ? (
              <>
                <FilterBar
                  filters={filters}
                  options={analytics.availableFilters}
                  onChange={handleFilterChange}
                  onReset={() => setFilters(defaultFilters)}
                  onExport={handleExport}
                  exporting={exporting}
                />

                {loading ? (
                  <div className="rounded-[2rem] bg-white/80 p-8 text-center shadow-panel">
                    Loading analytics...
                  </div>
                ) : (
                  <>
                    <KpiGrid kpis={analytics.kpis} />

                    <div className="grid gap-6 xl:grid-cols-2">
                      <ChartCard type="bar" {...analytics.barChart} />
                      <ChartCard type="line" {...analytics.lineChart} />
                    </div>

                    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                      <ChartCard type="pie" {...analytics.pieChart} />
                      <section className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-panel">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                          Dashboard Notes
                        </p>
                        <h3 className="mt-2 text-2xl font-bold">
                          Interpretable summaries for the current view
                        </h3>
                        <div className="mt-5 space-y-3 text-sm text-slate-300">
                          {analytics.chartSummaries.map((summary) => (
                            <p key={summary}>{summary}</p>
                          ))}
                        </div>
                        <div className="mt-6 rounded-2xl bg-white/10 p-4 text-sm text-slate-200">
                          <p>
                            <strong>Rows in view:</strong> {analytics.filteredRowCount}
                          </p>
                          <p className="mt-2">
                            <strong>Primary metric:</strong>{' '}
                            {analytics.dataset.summary.primaryNumeric || 'Not inferred'}
                          </p>
                          <p className="mt-2">
                            <strong>Primary date:</strong>{' '}
                            {analytics.dataset.summary.primaryDate || 'Not inferred'}
                          </p>
                        </div>
                      </section>
                    </div>
                  </>
                )}
              </>
            ) : (
              <section className="rounded-[2rem] bg-white/80 p-8 text-center shadow-panel">
                <h2 className="text-2xl font-bold text-ink">No dashboard yet</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Upload a CSV file to populate MongoDB and generate interactive analytics.
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
