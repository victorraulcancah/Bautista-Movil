import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppScreen } from '@/components/ui/AppScreen';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { comprobanteService, type Comprobante, TIPO_LABEL } from '@/services/comprobante.service';

export default function ComprobantesScreen() {
  const [comprobantes, setComprobantes] = useState<Comprobante[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setError('');
      const res = await comprobanteService.listar();
      setComprobantes(res.data);
    } catch {
      setError('No se pudo cargar los comprobantes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const onRefresh = () => {
    setRefreshing(true);
    cargar();
  };

  return (
    <AppScreen title="Comprobantes" loading={loading}>
      {error ? (
        <View className="m-4 p-4 bg-red-50 rounded-xl border border-red-100 flex-row items-center gap-2">
          <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
          <Text className="text-red-600 text-sm flex-1">{error}</Text>
        </View>
      ) : null}

      <FlatList
        data={comprobantes}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#1A56A0']} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="receipt-outline"
              title="Sin comprobantes"
              description="Aún no hay comprobantes emitidos."
            />
          ) : null
        }
        renderItem={({ item }) => <ComprobanteCard comprobante={item} />}
      />
    </AppScreen>
  );
}

function ComprobanteCard({ comprobante }: { comprobante: Comprobante }) {
  const fecha = comprobante.fecha_emision
    ? new Date(comprobante.fecha_emision).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

  return (
    <Pressable className="bg-white rounded-2xl p-4 gap-3 shadow-sm border border-gray-100 active:opacity-80">
      {/* Fila superior */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="w-8 h-8 rounded-lg bg-primary/10 items-center justify-center">
            <Ionicons name="receipt-outline" size={16} color="#1A56A0" />
          </View>
          <View>
            <Text className="text-sm font-bold text-gray-800">
              {TIPO_LABEL[comprobante.tipo_documento] ?? comprobante.tipo_documento}
            </Text>
            <Text className="text-xs text-muted">
              {comprobante.serie}-{String(comprobante.numero).padStart(8, '0')}
            </Text>
          </View>
        </View>
        <Badge estado={comprobante.estado} />
      </View>

      {/* Cliente */}
      <View className="flex-row items-center gap-2">
        <Ionicons name="person-outline" size={14} color="#9CA3AF" />
        <Text className="text-sm text-gray-600 flex-1" numberOfLines={1}>
          {comprobante.cliente_nombre}
        </Text>
        <Text className="text-xs text-muted">{comprobante.cliente_num_doc}</Text>
      </View>

      {/* Fila inferior */}
      <View className="flex-row items-center justify-between pt-2 border-t border-gray-50">
        <View className="flex-row items-center gap-1">
          <Ionicons name="calendar-outline" size={13} color="#9CA3AF" />
          <Text className="text-xs text-muted">{fecha}</Text>
        </View>
        <Text className="text-base font-bold text-primary">
          S/ {Number(comprobante.total).toFixed(2)}
        </Text>
      </View>
    </Pressable>
  );
}
