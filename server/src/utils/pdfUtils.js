const PDFDocument = require('pdfkit');

function streamAnalyticsPdf(res, analytics) {
  const document = new PDFDocument({ margin: 40 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${analytics.dataset.name.replace(/\s+/g, '_')}_report.pdf"`,
  );

  document.pipe(res);

  document.fontSize(22).text('Business Analytics Report');
  document.moveDown(0.5);
  document
    .fontSize(12)
    .fillColor('#475569')
    .text(`Dataset: ${analytics.dataset.name}`)
    .text(`Source file: ${analytics.dataset.originalFileName}`)
    .text(`Records in view: ${analytics.filteredRowCount}`)
    .text(
      `Generated at: ${new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })}`,
    );

  document.moveDown();
  document.fillColor('#0f172a').fontSize(16).text('Applied Filters');
  document
    .fontSize(11)
    .text(`Date range: ${analytics.activeFilters.startDate || 'Any'} to ${analytics.activeFilters.endDate || 'Any'}`)
    .text(`Category: ${analytics.activeFilters.category || 'All'}`)
    .text(`Region: ${analytics.activeFilters.region || 'All'}`);

  document.moveDown();
  document.fontSize(16).text('Key Metrics');
  analytics.kpis.forEach((kpi) => {
    document
      .fontSize(11)
      .text(`${kpi.label}: ${typeof kpi.value === 'number' ? kpi.value.toLocaleString() : kpi.value}`);
  });

  document.moveDown();
  document.fontSize(16).text('Chart Highlights');
  analytics.chartSummaries.forEach((summary) => {
    document.fontSize(11).text(`- ${summary}`);
  });

  document.moveDown();
  document.fontSize(16).text('Dataset Summary');
  document
    .fontSize(11)
    .text(`Primary metric: ${analytics.dataset.summary.primaryNumeric || 'Not inferred'}`)
    .text(`Primary date column: ${analytics.dataset.summary.primaryDate || 'Not inferred'}`)
    .text(`Primary category: ${analytics.dataset.summary.primaryCategory || 'Not inferred'}`)
    .text(`Primary region: ${analytics.dataset.summary.primaryRegion || 'Not inferred'}`);

  document.end();
}

module.exports = { streamAnalyticsPdf };

