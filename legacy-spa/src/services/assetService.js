import api from './api';

export const assetService = {
  // Get all assets
  getAllAssets: async (params) => {
    const response = await api.get('/assets', { params });
    return response.data;
  },

  // Get single asset
  getAssetById: async (id) => {
    const response = await api.get(`/assets/${id}`);
    return response.data;
  },

  // Create new asset
  createAsset: async (assetData) => {
    const response = await api.post('/assets', assetData);
    return response.data;
  },

  // Update asset
  updateAsset: async (id, assetData) => {
    const response = await api.put(`/assets/${id}`, assetData);
    return response.data;
  },

  // Delete asset
  deleteAsset: async (id) => {
    const response = await api.delete(`/assets/${id}`);
    return response.data;
  },

  // Search assets
  searchAssets: async (query) => {
    const response = await api.get('/assets/search', { params: { q: query } });
    return response.data;
  },
};
