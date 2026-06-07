const { isBlank, parseDateValue, parseNumericValue } = require('./csvUtils');

const EMPTY_SERIES = { labels: [], values: [] };

function formatNumber(value) {
  return Number.isFinite(value) ? Number(value.toFixed(2)) : 0;
}

function formatPercent(value) {
  return `${formatNumber(value)}%`;
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(month) {
  const [year, monthIndex] = month.split('-').map(Number);
  return new Date(year, monthIndex - 1, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

function applyFilters(rows, summary, filters) {
  const { primaryDate, primaryCategory, primaryRegion } = summary;

  return rows.filter((row) => {
    if (filters.category && primaryCategory) {
      if (String(row[primaryCategory] || '') !== filters.category) {
        return false;
      }
    }

    if (filters.region && primaryRegion) {
      if (String(row[primaryRegion] || '') !== filters.region) {
        return false;
      }
    }

    if ((filters.startDate || filters.endDate) && primaryDate) {
      const dateValue = parseDateValue(row[primaryDate]);
      if (!dateValue) {
        return false;
      }

      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        if (dateValue < startDate) {
          return false;
        }
      }

      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        if (dateValue > endDate) {
          return false;
        }
      }
    }

    return true;
  });
}

function sumBy(rows, dimension, measure) {
  const grouped = new Map();

  for (const row of rows) {
    const key = isBlank(row[dimension]) ? 'Unspecified' : String(row[dimension]);
    const value = parseNumericValue(row[measure]) || 0;
    grouped.set(key, (grouped.get(key) || 0) + value);
  }

  return [...grouped.entries()]
    .map(([label, value]) => ({ label, value: formatNumber(value) }))
    .sort((left, right) => right.value - left.value);
}

function buildTrend(rows, dateColumn, measureColumn) {
  if (!dateColumn) {
    return EMPTY_SERIES;
  }

  const grouped = new Map();

  for (const row of rows) {
    const dateValue = parseDateValue(row[dateColumn]);
    if (!dateValue) {
      continue;
    }

    const key = monthKey(dateValue);
    const amount = parseNumericValue(row[measureColumn]) || 0;
    grouped.set(key, (grouped.get(key) || 0) + amount);
  }

  const ordered = [...grouped.entries()].sort(([left], [right]) =>
    left.localeCompare(right),
  );

  return {
    labels: ordered.map(([key]) => monthLabel(key)),
    values: ordered.map(([, value]) => formatNumber(value)),
  };
}

function buildFilters(rows, summary) {
  const { primaryCategory, primaryRegion, primaryDate } = summary;
  const categories = primaryCategory
    ? [...new Set(rows.map((row) => row[primaryCategory]).filter(Boolean))].sort()
    : [];
  const regions = primaryRegion
    ? [...new Set(rows.map((row) => row[primaryRegion]).filter(Boolean))].sort()
    : [];

  const dates = primaryDate
    ? rows
        .map((row) => parseDateValue(row[primaryDate]))
        .filter(Boolean)
        .sort((left, right) => left - right)
    : [];

  return {
    categories,
    regions,
    minDate: dates[0] ? dates[0].toISOString().slice(0, 10) : null,
    maxDate: dates[dates.length - 1]
      ? dates[dates.length - 1].toISOString().slice(0, 10)
      : null,
  };
}

function getMetricValue(row, metricKey) {
  return parseNumericValue(row[metricKey]) || 0;
}

function getTopLabel(groups) {
  return groups[0]?.label || 'N/A';
}

function buildKpis(filteredRows, summary) {
  const { primaryNumeric, primaryCategory, primaryRegion, primaryDate } = summary;
  const totalOrders = filteredRows.length;
  const totalRevenue = primaryNumeric
    ? filteredRows.reduce((sum, row) => sum + getMetricValue(row, primaryNumeric), 0)
    : 0;
  const averageOrderValue = totalOrders ? totalRevenue / totalOrders : 0;
  const categoryGroups = primaryCategory
    ? sumBy(filteredRows, primaryCategory, primaryNumeric)
    : [];
  const regionGroups = primaryRegion
    ? sumBy(filteredRows, primaryRegion, primaryNumeric)
    : [];
  const trend = buildTrend(filteredRows, primaryDate, primaryNumeric);
  const latestTrendValue = trend.values[trend.values.length - 1] || 0;
  const previousTrendValue = trend.values[trend.values.length - 2] || 0;
  const monthlyGrowth =
    previousTrendValue > 0
      ? ((latestTrendValue - previousTrendValue) / previousTrendValue) * 100
      : 0;
  const dailyAverage =
    trend.values.length > 0 ? totalRevenue / Math.max(trend.values.length * 30, 1) : 0;
  const highestOrder = primaryNumeric
    ? Math.max(...filteredRows.map((row) => getMetricValue(row, primaryNumeric)), 0)
    : 0;

  return [
    { label: 'Total Revenue', value: totalRevenue, tone: 'mint' },
    { label: 'Average Order Value', value: averageOrderValue, tone: 'gold' },
    { label: 'Total Orders', value: totalOrders, tone: 'coral', isCurrency: false },
    {
      label: 'Top Category',
      value: getTopLabel(categoryGroups),
      tone: 'mint',
      textual: true,
    },
    {
      label: 'Top Region',
      value: getTopLabel(regionGroups),
      tone: 'coral',
      textual: true,
    },
    {
      label: 'Monthly Growth',
      value: formatPercent(monthlyGrowth),
      tone: monthlyGrowth >= 0 ? 'mint' : 'coral',
      textual: true,
    },
    {
      label: 'Highest Order',
      value: highestOrder,
      tone: 'gold',
    },
    {
      label: 'Unique Categories',
      value: categoryGroups.length,
      tone: 'mint',
      isCurrency: false,
    },
    {
      label: 'Unique Regions',
      value: regionGroups.length,
      tone: 'gold',
      isCurrency: false,
    },
    {
      label: 'Avg Daily Revenue',
      value: dailyAverage,
      tone: 'coral',
    },
  ];
}

function buildChartPayload(filteredRows, summary) {
  const metric = summary.primaryNumeric;
  const categoryDimension = summary.primaryCategory || summary.primaryRegion;
  const pieDimension = summary.primaryRegion || summary.primaryCategory;
  const barRows =
    metric && categoryDimension ? sumBy(filteredRows, categoryDimension, metric).slice(0, 8) : [];
  const pieRows =
    metric && pieDimension ? sumBy(filteredRows, pieDimension, metric).slice(0, 5) : [];
  const trend = metric
    ? buildTrend(filteredRows, summary.primaryDate, metric)
    : EMPTY_SERIES;

  return {
    barChart: {
      title: categoryDimension
        ? `${metric || 'Metric'} by ${categoryDimension}`
        : 'Distribution by dimension',
      labels: barRows.map((entry) => entry.label),
      values: barRows.map((entry) => entry.value),
    },
    lineChart: {
      title: summary.primaryDate ? `${metric || 'Metric'} trend over time` : 'Trend unavailable',
      labels: trend.labels,
      values: trend.values,
    },
    pieChart: {
      title: pieDimension
        ? `${metric || 'Metric'} share by ${pieDimension}`
        : 'Share unavailable',
      labels: pieRows.map((entry) => entry.label),
      values: pieRows.map((entry) => entry.value),
    },
    chartSummaries: [
      barRows[0]
        ? `Top ${categoryDimension} is ${barRows[0].label} with ${barRows[0].value.toLocaleString()}.`
        : 'Not enough dimensional data for a category comparison chart.',
      trend.values.length >= 2
        ? `Trend covers ${trend.labels.length} periods and ends at ${trend.values[trend.values.length - 1].toLocaleString()}.`
        : 'Not enough dated records for a trend analysis.',
      pieRows[0]
        ? `${pieRows[0].label} leads the share breakdown at ${pieRows[0].value.toLocaleString()}.`
        : 'Not enough dimensional data for a share breakdown.',
    ],
  };
}

function computeAnalytics(dataset, rows, rawFilters = {}) {
  const activeFilters = {
    startDate: rawFilters.startDate || null,
    endDate: rawFilters.endDate || null,
    category: rawFilters.category || null,
    region: rawFilters.region || null,
  };

  const availableFilters = buildFilters(rows, dataset.summary);
  const filteredRows = applyFilters(rows, dataset.summary, activeFilters);
  const kpis = buildKpis(filteredRows, dataset.summary);
  const charts = buildChartPayload(filteredRows, dataset.summary);

  return {
    dataset: {
      id: dataset._id,
      name: dataset.name,
      originalFileName: dataset.originalFileName,
      rowCount: dataset.rowCount,
      columns: dataset.columns,
      summary: dataset.summary,
      uploadedAt: dataset.createdAt,
    },
    activeFilters,
    availableFilters,
    filteredRowCount: filteredRows.length,
    kpis,
    ...charts,
  };
}

module.exports = { computeAnalytics };
