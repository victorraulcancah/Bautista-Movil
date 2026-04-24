import apiClient from '@/lib/api-client';

export interface Pagador {
  id_usuario: number;
  nombres: string;
  apellidos: string;
  telefono_1: string | null;
  numero_doc: string;
  mensualidad: number | null;
  estu_id: number;
  id_contacto: number;
  pagos_count: number;
}

export interface PagadoresResponse {
  data: Pagador[];
  current_page: number;
  last_page: number;
  total: number;
}

export const pagoService = {
  async listarPagadores(search = '', page = 1): Promise<PagadoresResponse> {
    const { data } = await apiClient.get<PagadoresResponse>('/pagos/pagadores', {
      params: { search, page, per_page: 20 },
    });
    return data;
  },
};
