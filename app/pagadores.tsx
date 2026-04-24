import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { pagoService, type Pagador } from '@/services/pago.service';
import { EmptyState } from '@/components/ui/EmptyState';
import { AppScreen } from '@/components/ui/AppScreen';

export default function PagadoresScreen() {
  const router = useRouter();
  const [pagadores, setPagadores] = useState<Pagador[]>([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargar = useCallback(async (q = search) => {
    try {
      const res = await pagoService.listarPagadores(q);
      setPagadores(res.data);
    } catch {
      setPagadores([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => { cargar(''); }, []);

  useEffect(() => {
    const t = setTimeout(() => cargar(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <AppScreen title="Seleccionar Pagador" onBack loading={loading}>
      {/* Buscador */}
      <View style={s.searchBox}>
        <Ionicons name="search-outline" size={18} color="#9CA3AF" />
        <TextInput
          style={s.searchInput}
          placeholder="Buscar por nombre o DNI..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </Pressable>
        )}
      </View>

      <FlatList
        data={pagadores}
        keyExtractor={(item) => item.id_contacto.toString()}
        contentContainerStyle={s.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); cargar(search); }}
            colors={['#1A56A0']}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="people-outline"
              title="Sin resultados"
              description="No se encontraron pagadores."
            />
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [s.card, pressed && s.cardPressed]}
            onPress={() => router.push({ pathname: '/emitir-factura', params: { contactoId: item.id_contacto, estuId: item.estu_id, nombre: `${item.nombres} ${item.apellidos}`, numDoc: item.numero_doc } })}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>
                {item.nombres.charAt(0)}{item.apellidos.charAt(0)}
              </Text>
            </View>

            <View style={s.info}>
              <Text style={s.nombre}>{item.nombres} {item.apellidos}</Text>
              <View style={s.row}>
                <Ionicons name="card-outline" size={13} color="#9CA3AF" />
                <Text style={s.sub}>{item.numero_doc}</Text>
                {item.telefono_1 ? (
                  <>
                    <Text style={s.dot}>·</Text>
                    <Ionicons name="call-outline" size={13} color="#9CA3AF" />
                    <Text style={s.sub}>{item.telefono_1}</Text>
                  </>
                ) : null}
              </View>
            </View>

            {item.pagos_count > 0 && (
              <View style={s.badge}>
                <Text style={s.badgeText}>{item.pagos_count}</Text>
              </View>
            )}

            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </Pressable>
        )}
      />
    </AppScreen>
  );
}

const s = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  list: {
    paddingHorizontal: 12,
    paddingBottom: 24,
    gap: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  cardPressed: {
    opacity: 0.75,
    backgroundColor: '#F9FAFB',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A56A0',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  nombre: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sub: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  dot: {
    color: '#D1D5DB',
    fontSize: 12,
  },
  badge: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
});
