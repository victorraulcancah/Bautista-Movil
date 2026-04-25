import { useMemo } from 'react';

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
  documento_referencia_serie?: string;
  documento_referencia_numero?: string;
  motivo_nota?: string;
}

type TabType = 'comprobantes' | 'credito' | 'debito';

export function useComprobanteFilters(
  comprobantes: Comprobante[],
  activeTab: TabType,
  search: string,
  tipoFilter: string,
  estadoFilter: string
) {
  const comprobantesBase = useMemo(
    () => comprobantes.filter((c) => c.tipo_documento === 'boleta' || c.tipo_documento === 'factura'),
    [comprobantes]
  );

  const notasCredito = useMemo(
    () => comprobantes.filter((c) => c.tipo_documento === 'nota_credito'),
    [comprobantes]
  );

  const notasDebito = useMemo(
    () => comprobantes.filter((c) => c.tipo_documento === 'nota_debito'),
    [comprobantes]
  );

  const filteredData = useMemo(() => {
    let data: Comprobante[] = [];

    if (activeTab === 'comprobantes') data = comprobantesBase;
    else if (activeTab === 'credito') data = notasCredito;
    else data = notasDebito;

    // Filtro por tipo (solo para tab comprobantes)
    if (activeTab === 'comprobantes' && tipoFilter !== 'todos') {
      data = data.filter((c) => c.tipo_documento === tipoFilter);
    }

    // Filtro por estado
    if (estadoFilter !== 'todos') {
      data = data.filter((c) => c.estado === estadoFilter);
    }

    // Búsqueda
    if (search) {
      const term = search.toLowerCase();
      data = data.filter(
        (c) =>
          c.cliente_nombre.toLowerCase().includes(term) ||
          c.cliente_num_doc.includes(term) ||
          `${c.serie}-${c.numero}`.toLowerCase().includes(term)
      );
    }

    return data;
  }, [activeTab, comprobantesBase, notasCredito, notasDebito, tipoFilter, estadoFilter, search]);

  const hasActiveFilters = tipoFilter !== 'todos' || estadoFilter !== 'todos' || search !== '';

  return {
    filteredData,
    comprobantesBase,
    notasCredito,
    notasDebito,
    hasActiveFilters,
  };
}
