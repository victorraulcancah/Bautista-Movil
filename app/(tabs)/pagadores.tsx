import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppScreen } from '@/components/ui/AppScreen';
import { SearchBar } from '@/components/ui/SearchBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { pagoService, type Pagador } from '@/services/pago.service';

export default function PagadoresScreen() {
  const router = useRouter();
  const [pagadores, setPagadores] = useState<Pagador[]>([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargar = useCallback(async (q: string) => {
    try {
      const res = await pagoService.listarPagadores(q);
      setPagadores(res.data);
    } catch {
      setPagadores([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { cargar(''); }, []);

  useEffect(() => {
    const t = setTimeout(() => cargar(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const onRefresh = () => { setRefreshing(true); cargar(search); };

  const goToFactura = (item: Pagador) =>
    router.push({
      pathname: '/emitir-factura' as any,
      params: {
        contactoId: String(item.id_contacto),
        estuId:     String(item.estu_id),
        nombre:     `${item.nombres} ${item.apellidos}`,
        numDoc:     item.numero_doc,
      },
    });

  return (
    <AppScreen title="Seleccionar Pagador" onBack loading={loading}>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Buscar por nombre o DNI..." />

      <FlatList
        data={pagadores}
        keyExtractor={(item) => item.id_contacto.toString()}
        contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 24, gap: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563EB']} />}
        ListEmptyComponent={
          !loading ? <EmptyState icon="people-outline" title="Sin resultados" description="No se encontraron pagadores." /> : null
        }
        renderItem={({ item }) => <PagadorCard item={item} onPress={() => goToFactura(item)} />}
      />
    </AppScreen>
  );
}

function PagadorCard({ item, onPress }: { item: Pagador; onPress: () => void }) {
  const initials = `${item.nombres.charAt(0)}${item.apellidos.charAt(0)}`;

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center bg-white rounded-2xl p-3.5 gap-3 border border-gray-100 active:opacity-70">

      {/* Avatar */}
      <View className="w-11 h-11 rounded-full bg-blue-100 items-center justify-center">
        <Text className="text-base font-bold text-primary-700">{initials}</Text>
      </View>

      {/* Info */}
      <View className="flex-1 gap-1">
        <Text className="text-sm font-semibold text-gray-800">{item.nombres} {item.apellidos}</Text>
        <View className="flex-row items-center gap-3">
          <View className="flex-row items-center gap-1">
            <Ionicons name="card-outline" size={12} color="#9CA3AF" />
            <Text className="text-xs text-gray-400">{item.numero_doc}</Text>
          </View>
          {item.telefono_1 ? (
            <View className="flex-row items-center gap-1">
              <Ionicons name="call-outline" size={12} color="#9CA3AF" />
              <Text className="text-xs text-gray-400">{item.telefono_1}</Text>
            </View>
          ) : null}
        </View>
        {item.mensualidad ? (
          <Text className="text-xs text-gray-500">
            Mensualidad: <Text className="font-semibold text-primary-600">S/ {Number(item.mensualidad).toFixed(2)}</Text>
          </Text>
        ) : null}
      </View>

      {/* Badge pagos pendientes */}
      {item.pagos_count > 0 && (
        <View className="bg-red-100 rounded-full px-2 py-0.5">
          <Text className="text-xs font-bold text-red-600">{item.pagos_count}</Text>
        </View>
      )}

      <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
    </Pressable>
  );
}
