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

export interface Pago {
  pag_id: number;
  contacto_id: number;
  estu_id: number;
  concepto_id: number;
  concepto_nombre: string | null;
  periodicidad: 'mensual' | 'unico' | null;
  pag_anual: number;
  pag_mes: string | null;
  pag_monto: number;
  pag_fecha: string | null;
  estatus: 0 | 1 | number;
  comprobante_id: number | null;
}

export const pagoService = {
  async listarPagadores(search = '', page = 1): Promise<PagadoresResponse> {
    const { data } = await apiClient.get<PagadoresResponse>('/pagos/pagadores', {
      params: { search, page, per_page: 20 },
    });
    return data;
  },

  async sincronizar(estuId: number): Promise<void> {
    await apiClient.post(`/pagos/sincronizar/${estuId}`);
  },

  async porContacto(contactoId: number): Promise<Pago[]> {
    const { data } = await apiClient.get<{ data: Pago[] }>(`/pagos/contactos/${contactoId}`);
    return data.data;
  },
};
