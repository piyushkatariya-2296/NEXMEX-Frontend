import { useState, useEffect } from 'react';
import { assetService } from '../services/assetService';

export const useAssets = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAssets = async (params) => {
    setLoading(true);
    setError(null);
    try {
      const data = await assetService.getAllAssets(params);
      setAssets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  return {
    assets,
    loading,
    error,
    refetch: fetchAssets,
  };
};
