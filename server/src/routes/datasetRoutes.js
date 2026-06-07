const express = require('express');
const multer = require('multer');
const datasetController = require('../controllers/datasetController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', upload.single('file'), datasetController.uploadCsv);
router.get('/datasets', datasetController.getDatasets);
router.get('/datasets/:datasetId', datasetController.getDatasetDetails);
router.get('/datasets/:datasetId/analytics', datasetController.getAnalytics);
router.get('/datasets/:datasetId/report', datasetController.generatePdfReport);

module.exports = router;
