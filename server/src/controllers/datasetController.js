const path = require('path');
const Dataset = require('../models/Dataset');
const Record = require('../models/Record');
const { computeAnalytics } = require('../utils/analyticsUtils');
const { inferDatasetMetadata, parseCsvBuffer } = require('../utils/csvUtils');
const { streamAnalyticsPdf } = require('../utils/pdfUtils');

function createHttpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function loadDatasetRows(datasetId) {
  const dataset = await Dataset.findById(datasetId).lean();
  if (!dataset) {
    throw createHttpError('Dataset not found.', 404);
  }

  const records = await Record.find({ datasetId: dataset._id }).lean();
  return {
    dataset,
    rows: records.map((record) => record.row),
  };
}

async function uploadCsv(req, res, next) {
  try {
    if (!req.file) {
      throw createHttpError('CSV file is required.');
    }

    const extension = path.extname(req.file.originalname).toLowerCase();
    if (extension !== '.csv') {
      throw createHttpError('Only CSV files are supported.');
    }

    const rows = parseCsvBuffer(req.file.buffer);
    if (!rows.length) {
      throw createHttpError('Uploaded CSV is empty.');
    }

    const metadata = inferDatasetMetadata(rows);
    const dataset = await Dataset.create({
      name: path.basename(req.file.originalname, extension),
      originalFileName: req.file.originalname,
      rowCount: rows.length,
      columns: metadata.columns,
      summary: metadata.summary,
    });

    await Record.insertMany(
      rows.map((row) => ({
        datasetId: dataset._id,
        row,
      })),
    );

    res.status(201).json({
      message: 'CSV uploaded successfully.',
      dataset,
    });
  } catch (error) {
    next(error);
  }
}

async function getDatasets(_req, res, next) {
  try {
    const datasets = await Dataset.find().sort({ createdAt: -1 }).lean();
    res.json(datasets);
  } catch (error) {
    next(error);
  }
}

async function getDatasetDetails(req, res, next) {
  try {
    const { dataset } = await loadDatasetRows(req.params.datasetId);
    res.json(dataset);
  } catch (error) {
    next(error);
  }
}

async function getAnalytics(req, res, next) {
  try {
    const { dataset, rows } = await loadDatasetRows(req.params.datasetId);
    const analytics = computeAnalytics(dataset, rows, req.query);

    res.json(analytics);
  } catch (error) {
    next(error);
  }
}

async function generatePdfReport(req, res, next) {
  try {
    const { dataset, rows } = await loadDatasetRows(req.params.datasetId);
    const analytics = computeAnalytics(dataset, rows, req.query);

    streamAnalyticsPdf(res, analytics);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  generatePdfReport,
  getAnalytics,
  getDatasetDetails,
  getDatasets,
  uploadCsv,
};
