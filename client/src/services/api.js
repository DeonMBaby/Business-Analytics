import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export async function fetchDatasets() {
  const response = await api.get('/datasets');
  return response.data;
}

export async function uploadDataset(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

export async function fetchAnalytics(datasetId, filters) {
  const response = await api.get(`/datasets/${datasetId}/analytics`, {
    params: filters,
  });
  return response.data;
}

export async function downloadReport(datasetId, filters) {
  const response = await api.get(`/datasets/${datasetId}/report`, {
    params: filters,
    responseType: 'blob',
  });

  return response.data;
}

