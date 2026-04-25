import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

interface ComprobanteCardProps {
  comprobante: Comprobante;
  onVerPDF: (comprobante: Comprobante) => void;
  onNotaCredito: (comprobante: Comprobante) => void;
  onNotaDebito: (comprobante: Comprobante) => void;
  loadingPdf?: boolean;
}

export function ComprobanteCard({
  comprobante,
  onVerPDF,
  onNotaCredito,
  onNotaDebito,
  loadingPdf = false,
}: ComprobanteCardProps) {
  const getTipoLabel = () => {
    switch (comprobante.tipo_documento) {
      case 'boleta':
        return 'Boleta';
      case 'factura':
        return 'Factura';
      case 'nota_credito':
        return 'Nota de Crédito';
      case 'nota_debito':
        return 'Nota de Débito';
      default:
        return comprobante.tipo_documento;
    }
  };

  const getEstadoColor = () => {
    switch (comprobante.estado) {
      case 'aceptado':
        return { bg: 'bg-green-100', text: 'text-green-700' };
      case 'generado':
        return { bg: 'bg-blue-100', text: 'text-blue-700' };
      case 'rechazado':
        return { bg: 'bg-red-100', text: 'text-red-700' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700' };
    }
  };

  const estadoColor = getEstadoColor();
  const isAceptado = comprobante.estado === 'aceptado';
  const isComprobanteBase =
    comprobante.tipo_documento === 'boleta' || comprobante.tipo_documento === 'factura';

  return (
    <View className="bg-white rounded-xl p-4 mb-3 shadow-sm">
      {/* Header */}
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-base font-bold text-gray-900 mb-1">{getTipoLabel()}</Text>
          <Text className="text-sm font-mono text-gray-600">
            {comprobante.serie}-{String(comprobante.numero).padStart(8, '0')}
          </Text>
          {comprobante.documento_referencia_serie && (
            <Text className="text-xs text-orange-600 mt-1">
              Ref: {comprobante.documento_referencia_serie}-{comprobante.documento_referencia_numero}
            </Text>
          )}
        </View>
        <View className={`px-3 py-1 rounded-full ${estadoColor.bg}`}>
          <Text className={`text-xs font-bold ${estadoColor.text}`}>
            {comprobante.estado.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Cliente */}
      <View className="flex-row items-center gap-2 mb-2">
        <Ionicons name="person-outline" size={14} color="#666" />
        <Text className="text-sm text-gray-700 flex-1" numberOfLines={1}>
          {comprobante.cliente_nombre}
        </Text>
      </View>

      {/* Documento */}
      <View className="flex-row items-center gap-2 mb-2">
        <Ionicons name="card-outline" size={14} color="#666" />
        <Text className="text-sm text-gray-600">{comprobante.cliente_num_doc}</Text>
      </View>

      {/* Motivo (si aplica) */}
      {comprobante.motivo_nota && (
        <View className="bg-gray-50 rounded-lg p-2 mb-2">
          <Text className="text-xs text-gray-600" numberOfLines={2}>
            {comprobante.motivo_nota}
          </Text>
        </View>
      )}

      {/* Footer con fecha y monto */}
      <View className="flex-row justify-between items-center pt-2 border-t border-gray-100">
        <View className="flex-row items-center gap-1">
          <Ionicons name="calendar-outline" size={12} color="#999" />
          <Text className="text-xs text-gray-500">
            {new Date(comprobante.fecha_emision).toLocaleDateString('es-PE')}
          </Text>
        </View>
        <Text className="text-lg font-bold text-blue-600">
          S/ {Number(comprobante.total).toFixed(2)}
        </Text>
      </View>

      {/* Botones de acción */}
      <View className="flex-row gap-2 mt-3 pt-3 border-t border-gray-100">
        {/* Ver PDF */}
        <Pressable
          onPress={() => onVerPDF(comprobante)}
          disabled={loadingPdf}
          className="flex-1 flex-row items-center justify-center gap-2 py-2 bg-purple-50 rounded-lg active:opacity-70"
        >
          <Ionicons name="eye-outline" size={18} color="#9333EA" />
          <Text className="text-sm font-semibold text-purple-700">Ver PDF</Text>
        </Pressable>

        {/* Nota de Crédito */}
        {isAceptado && isComprobanteBase && (
          <Pressable
            onPress={() => onNotaCredito(comprobante)}
            className="flex-row items-center justify-center gap-1 px-3 py-2 bg-orange-50 rounded-lg active:opacity-70"
          >
            <Ionicons name="remove-circle-outline" size={18} color="#EA580C" />
            <Text className="text-xs font-semibold text-orange-700">N.C.</Text>
          </Pressable>
        )}

        {/* Nota de Débito */}
        {isAceptado && isComprobanteBase && (
          <Pressable
            onPress={() => onNotaDebito(comprobante)}
            className="flex-row items-center justify-center gap-1 px-3 py-2 bg-green-50 rounded-lg active:opacity-70"
          >
            <Ionicons name="add-circle-outline" size={18} color="#16A34A" />
            <Text className="text-xs font-semibold text-green-700">N.D.</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
