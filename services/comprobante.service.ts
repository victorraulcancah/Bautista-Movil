import apiClient from '@/lib/api-client';

export interface ComprobanteItem {
  id: number;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Comprobante {
  id: number;
  tipo_documento: 'boleta' | 'factura' | 'nota_credito' | 'nota_debito';
  serie: string;
  numero: number;
  fecha_emision: string | null;
  cliente_tipo_doc: '01' | '06';
  cliente_num_doc: string;
  cliente_nombre: string;
  cliente_direccion: string | null;
  op_gravada: number;
  igv: number;
  total: number;
  estado: 'borrador' | 'generado' | 'enviado' | 'aceptado' | 'rechazado' | 'anulado';
  nombre_archivo: string | null;
  hash: string | null;
  qr_info: string | null;
  contenido_xml: string | null;
  sunat_response: string | null;
  items?: ComprobanteItem[];
}

export interface ComprobantesResponse {
  data: Comprobante[];
  current_page: number;
  last_page: number;
  total: number;
}

export const comprobanteService = {
  async listar(page = 1, filters?: { tipo?: string; estado?: string }): Promise<ComprobantesResponse> {
    const params = { page, per_page: 20, ...filters };
    const { data } = await apiClient.get<ComprobantesResponse>('/comprobantes', { params });
    return data;
  },

  async show(id: number): Promise<Comprobante> {
    const { data } = await apiClient.get<{ comprobante: Comprobante }>(`/comprobantes/${id}`);
    return data.comprobante;
  },

  async enviarSunat(id: number): Promise<Comprobante> {
    const { data } = await apiClient.post<{ comprobante: Comprobante }>(`/comprobantes/${id}/enviar`);
    return data.comprobante;
  },
};

export const TIPO_LABEL: Record<string, string> = {
  boleta:       'Boleta',
  factura:      'Factura',
  nota_credito: 'Nota de Crédito',
  nota_debito:  'Nota de Débito',
};
