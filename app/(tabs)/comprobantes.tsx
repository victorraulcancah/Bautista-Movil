import { useState } from 'react';
import { View, Text, FlatList, Pressable, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/auth-context';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SearchInput } from '@/components/ui/search-input';
import { LoadingView } from '@/components/ui/loading-view';
import { EmptyView } from '@/components/ui/empty-view';
import { ComprobanteCard } from '@/components/comprobantes/comprobante-card';
import { PdfModal } from '@/components/comprobantes/pdf-modal';
import { FiltrosModal } from '@/components/comprobantes/filtros-modal';
import { NotaModal } from '@/components/comprobantes/nota-modal';
import { useComprobantes } from '@/hooks/useComprobantes';
import { useComprobanteFilters } from '@/hooks/useComprobanteFilters';
import { API_BASE_URL } from '@/constants/api';

type TabType = 'comprobantes' | 'credito' | 'debito';
type NotaTipo = 'credito' | 'debito' | null;

export default function ComprobantesScreen() {
  const { token } = useAuth();
  const { comprobantes, loading, refreshing, onRefresh } = useComprobantes(token);

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('comprobantes');
  const [tipoFilter, setTipoFilter] = useState<string>('todos');
  const [estadoFilter, setEstadoFilter] = useState<string>('todos');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedComprobante, setSelectedComprobante] = useState<any>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [showNotaModal, setShowNotaModal] = useState(false);
  const [notaTipo, setNotaTipo] = useState<NotaTipo>(null);
  const [notaLoading, setNotaLoading] = useState(false);

  const { filteredData, comprobantesBase, notasCredito, notasDebito, hasActiveFilters } =
    useComprobanteFilters(comprobantes, activeTab, search, tipoFilter, estadoFilter);

  const clearFilters = () => {
    setTipoFilter('todos');
    setEstadoFilter('todos');
    setSearch('');
  };

  const handleVerPDF = async (comprobante: any) => {
    try {
      setSelectedComprobante(comprobante);
      const response = await fetch(`${API_BASE_URL}/comprobantes/${comprobante.id}/pdf-token`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      const data = await response.json();
      const url = `${API_BASE_URL.replace('/api', '')}/comprobantes/${comprobante.id}/pdf?token=${data.token}`;
      setPdfUrl(url);
      setShowPdfModal(true);
    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al abrir el comprobante');
    }
  };

  const handleNotaCredito = (comprobante: any) => {
    setSelectedComprobante(comprobante);
    setNotaTipo('credito');
    setShowNotaModal(true);
  };

  const handleNotaDebito = (comprobante: any) => {
    setSelectedComprobante(comprobante);
    setNotaTipo('debito');
    setShowNotaModal(true);
  };

  const handleNotaSubmit = async (data: { motivo: string; monto: string; tipoNota: string }) => {
    if (!selectedComprobante || !notaTipo || !token) return;

    try {
      setNotaLoading(true);
      const endpoint = notaTipo === 'credito' ? '/comprobantes/nota-credito' : '/comprobantes/nota-debito';

      const payload = {
        comprobante_referencia_id: selectedComprobante.id,
        tipo_nota: data.tipoNota,
        motivo_nota: data.motivo,
        total: parseFloat(data.monto),
        items: [
          {
            cod_producto: notaTipo === 'credito' ? `NC-${data.tipoNota}` : `ND-${data.tipoNota}`,
            descripcion: data.motivo,
            cantidad: 1,
            precio: parseFloat(data.monto),
          },
        ],
      };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Error al crear la nota');
      }

      Alert.alert(
        'Éxito',
        `Nota de ${notaTipo === 'credito' ? 'crédito' : 'débito'} creada correctamente`,
        [{ text: 'OK', onPress: () => onRefresh() }]
      );

      setShowNotaModal(false);
      setSelectedComprobante(null);
      setNotaTipo(null);
    } catch (error) {
      console.error('Error creando nota:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Error al crear la nota');
    } finally {
      setNotaLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader
        title="Comprobantes"
        showBack={true}
        rightAction={
          <Pressable onPress={() => setShowFilters(true)} className="p-2">
            <View className="relative">
              <Ionicons name="filter" size={24} color="#fff" />
              {hasActiveFilters && <View className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />}
            </View>
          </Pressable>
        }
      />

      <SearchInput value={search} onChangeText={setSearch} placeholder="Buscar comprobante..." />

      {/* Tabs */}
      <View className="flex-row gap-2 px-4 mt-4 mb-3">
        <Pressable
          onPress={() => setActiveTab('comprobantes')}
          className={`flex-1 py-2 rounded-xl ${activeTab === 'comprobantes' ? 'bg-[#00a65a]' : 'bg-white'}`}
        >
          <Text
            className={`text-center text-xs font-bold ${
              activeTab === 'comprobantes' ? 'text-white' : 'text-gray-600'
            }`}
          >
            Comprobantes ({comprobantesBase.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('credito')}
          className={`flex-1 py-2 rounded-xl ${activeTab === 'credito' ? 'bg-orange-600' : 'bg-white'}`}
        >
          <Text
            className={`text-center text-xs font-bold ${
              activeTab === 'credito' ? 'text-white' : 'text-gray-600'
            }`}
          >
            N. Crédito ({notasCredito.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('debito')}
          className={`flex-1 py-2 rounded-xl ${activeTab === 'debito' ? 'bg-blue-600' : 'bg-white'}`}
        >
          <Text
            className={`text-center text-xs font-bold ${
              activeTab === 'debito' ? 'text-white' : 'text-gray-600'
            }`}
          >
            N. Débito ({notasDebito.length})
          </Text>
        </Pressable>
      </View>

      {/* Indicador de filtros activos */}
      {hasActiveFilters && (
        <View className="mx-4 mb-3 bg-blue-50 border border-blue-200 rounded-lg p-3 flex-row items-center justify-between">
          <View className="flex-row items-center gap-2 flex-1">
            <Ionicons name="funnel" size={16} color="#2563EB" />
            <Text className="text-sm text-blue-700 flex-1">
              Filtros activos ({filteredData.length} resultados)
            </Text>
          </View>
          <Pressable onPress={clearFilters} className="px-3 py-1 bg-blue-100 rounded-lg">
            <Text className="text-xs font-bold text-blue-700">Limpiar</Text>
          </Pressable>
        </View>
      )}

      {loading ? (
        <LoadingView message="Cargando comprobantes..." />
      ) : (
        <FlatList
          data={filteredData}
          renderItem={({ item }) => (
            <ComprobanteCard
              comprobante={item}
              onVerPDF={handleVerPDF}
              onNotaCredito={handleNotaCredito}
              onNotaDebito={handleNotaDebito}
            />
          )}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 16 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563A8']} />}
          ListEmptyComponent={
            <EmptyView
              icon="receipt-outline"
              message={`No hay ${
                activeTab === 'comprobantes'
                  ? 'comprobantes'
                  : activeTab === 'credito'
                    ? 'notas de crédito'
                    : 'notas de débito'
              } registrados`}
            />
          }
        />
      )}

      {/* Modales */}
      <FiltrosModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        tipoFilter={tipoFilter}
        onTipoChange={setTipoFilter}
        estadoFilter={estadoFilter}
        onEstadoChange={setEstadoFilter}
        onClearFilters={clearFilters}
        activeTab={activeTab}
      />

      <PdfModal
        visible={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        comprobante={selectedComprobante}
        pdfUrl={pdfUrl}
      />

      <NotaModal
        visible={showNotaModal}
        onClose={() => {
          setShowNotaModal(false);
          setSelectedComprobante(null);
          setNotaTipo(null);
        }}
        tipo={notaTipo || 'credito'}
        comprobante={selectedComprobante}
        onSubmit={handleNotaSubmit}
        token={token}
      />
    </SafeAreaView>
  );
}
