const Papa = require('papaparse');

const NUMERIC_HINTS = [
  'sales',
  'revenue',
  'amount',
  'total',
  'value',
  'price',
  'profit',
];
const DATE_HINTS = ['date', 'time', 'month', 'day'];
const CATEGORY_HINTS = ['category', 'product', 'segment', 'type', 'department'];
const REGION_HINTS = ['region', 'country', 'state', 'city', 'market', 'territory'];

function isBlank(value) {
  return value === null || value === undefined || String(value).trim() === '';
}

function parseNumericValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const cleaned = value.replace(/[$,%\s]/g, '').replace(/,/g, '');

  if (!cleaned || Number.isNaN(Number(cleaned))) {
    return null;
  }

  return Number(cleaned);
}

function parseDateValue(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function normalizeRow(rawRow) {
  return Object.entries(rawRow).reduce((cleanedRow, [key, value]) => {
    const columnName = String(key || '').trim();

    if (!columnName) {
      return cleanedRow;
    }

    cleanedRow[columnName] = typeof value === 'string' ? value.trim() : value ?? '';
    return cleanedRow;
  }, {});
}

function parseCsvBuffer(buffer) {
  const csvText = buffer.toString('utf-8');
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  if (result.errors?.length) {
    const firstError = result.errors[0];
    throw new Error(`CSV parse error: ${firstError.message}`);
  }

  return result.data.map(normalizeRow).filter((row) => Object.keys(row).length > 0);
}

function inferColumnType(rows, columnName) {
  let numericHits = 0;
  let dateHits = 0;
  let valueCount = 0;
  const sampleValues = [];

  for (const row of rows.slice(0, 100)) {
    const value = row[columnName];
    if (isBlank(value)) {
      continue;
    }

    valueCount += 1;
    if (sampleValues.length < 3) {
      sampleValues.push(String(value));
    }

    if (parseNumericValue(value) !== null) {
      numericHits += 1;
    }

    if (parseDateValue(value)) {
      dateHits += 1;
    }
  }

  if (valueCount === 0) {
    return { type: 'string', sampleValues };
  }

  if (numericHits / valueCount >= 0.7) {
    return { type: 'number', sampleValues };
  }

  if (dateHits / valueCount >= 0.7) {
    return { type: 'date', sampleValues };
  }

  return { type: 'string', sampleValues };
}

function chooseColumn(columns, preferredKeywords) {
  return (
    columns.find((column) =>
      preferredKeywords.some((keyword) =>
        column.toLowerCase().includes(keyword.toLowerCase()),
      ),
    ) || columns[0] || null
  );
}

function getColumnsByType(columns, type) {
  return columns
    .filter((column) => column.type === type)
    .map((column) => column.name);
}

function inferDatasetMetadata(rows) {
  if (!rows.length) {
    throw new Error('CSV file does not contain any rows.');
  }

  const columnNames = Object.keys(rows[0]);
  const columns = columnNames.map((name) => ({
    name,
    ...inferColumnType(rows, name),
  }));

  const numericColumns = getColumnsByType(columns, 'number');
  const dateColumns = getColumnsByType(columns, 'date');
  const stringColumns = getColumnsByType(columns, 'string');

  return {
    columns,
    summary: {
      numericColumns,
      dateColumns,
      categoricalColumns: stringColumns,
      primaryNumeric: chooseColumn(numericColumns, NUMERIC_HINTS),
      primaryDate: chooseColumn(dateColumns, DATE_HINTS),
      primaryCategory: chooseColumn(stringColumns, CATEGORY_HINTS),
      primaryRegion: chooseColumn(stringColumns, REGION_HINTS),
    },
  };
}

module.exports = {
  inferDatasetMetadata,
  isBlank,
  parseCsvBuffer,
  parseDateValue,
  parseNumericValue,
};
