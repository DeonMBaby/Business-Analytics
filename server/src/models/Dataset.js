const mongoose = require('mongoose');

const columnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['number', 'date', 'string'],
      default: 'string',
    },
    sampleValues: [{ type: String }],
  },
  { _id: false },
);

const datasetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    originalFileName: { type: String, required: true },
    rowCount: { type: Number, default: 0 },
    columns: [columnSchema],
    summary: {
      numericColumns: [{ type: String }],
      dateColumns: [{ type: String }],
      categoricalColumns: [{ type: String }],
      primaryNumeric: { type: String, default: null },
      primaryDate: { type: String, default: null },
      primaryCategory: { type: String, default: null },
      primaryRegion: { type: String, default: null },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Dataset', datasetSchema);

