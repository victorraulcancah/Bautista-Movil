import { useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth-context';
import { API_BASE_URL } from '@/constants/api';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SearchInput } from '@/components/ui/search-input';
import { LoadingView } from '@/components/ui/loading-view';
import { EmptyView } from '@/components/ui/empty-view';

interface Pagador {
  id_contacto: number;
  id_usuario: number;
  estu_id: number;
  numero_doc: string;
  nombres: string;
  apellidos: string;
  telefono_1: string;
  mensualidad: string;
}

export default function PagadoresScreen() {
  const { token } = useAuth();
  const router = useRouter();
  const [pagadores, setPagadores] = useState<Pagador[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPagadores();
  }, []);

  const fetchPagadores = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/pagos/pagadores`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });
      const data = await response.json();
      setPagadores(data.data || []);
    } catch (error) {
      console.error('Error fetching pagadores:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPagadores = pagadores.filter(p =>
    `${p.nombres} ${p.apellidos} ${p.numero_doc}`.toLowerCase().includes(search.toLowerCase())
  );

  const renderPagador = ({ item }: { item: Pagador }) => (
    <Pressable
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm active:opacity-70 active:scale-[0.98]"
      onPress={() => router.push(`/pagador/${item.id_contacto}` as any)}
    >
      <View className="flex-row items-center gap-3 mb-3">
        <View className="w-12 h-12 rounded-full bg-[#2563A8] items-center justify-center">
          <Ionicons name="person" size={24} color="#fff" />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-gray-900 mb-1">
            {item.nombres} {item.apellidos}
          </Text>
          <Text className="text-sm text-gray-600 mb-0.5">DNI: {item.numero_doc}</Text>
          {item.telefono_1 && (
            <View className="flex-row items-center gap-1">
              <Ionicons name="call-outline" size={12} color="#999" />
              <Text className="text-xs text-gray-500">{item.telefono_1}</Text>
            </View>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#2563A8" />
      </View>
      
      {item.mensualidad && (
        <View className="flex-row justify-between items-center pt-3 border-t border-gray-100">
          <Text className="text-sm text-gray-600">Mensualidad:</Text>
          <Text className="text-base font-bold text-green-600">
            S/ {Number(item.mensualidad).toFixed(2)}
          </Text>
        </View>
      )}
    </Pressable>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Listado de Pagadores" showBack={false} />
      
      <SearchInput
        value={search}
        onChangeText={setSearch}
        placeholder="Buscar pagador..."
      />

      {loading ? (
        <LoadingView message="Cargando pagadores..." />
      ) : (
        <FlatList
          data={filteredPagadores}
          renderItem={renderPagador}
          keyExtractor={(item) => item.id_contacto.toString()}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <EmptyView icon="people-outline" message="No se encontraron pagadores" />
          }
        />
      )}
    </SafeAreaView>
  );
}
