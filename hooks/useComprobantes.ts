import { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '@/constants/api';

interface Comprobante {
  id: number;
  tipo_documento: string;
  serie: string;
  numero: string;
  fecha_emision: string;
  cliente_nombre: string;
  cliente_num_doc: string;
  total: number;
  estado: string;
  moneda: string;
  documento_referencia_serie?: string;
  documento_referencia_numero?: string;
  motivo_nota?: string;
}

export function useComprobantes(token: string | null) {
  const [comprobantes, setComprobantes] = useState<Comprobante[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchComprobantes = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/comprobantes`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });
      const data = await response.json();
      setComprobantes(data.data || []);
    } catch (error) {
      console.error('Error fetching comprobantes:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchComprobantes();
  }, [fetchComprobantes]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchComprobantes();
  }, [fetchComprobantes]);

  return { comprobantes, loading, refreshing, onRefresh };
}
