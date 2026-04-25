import { useState, useEffect } from 'react';
import { View, Text, Pressable, Modal, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE_URL } from '@/constants/api';

interface TipoNota {
  value: string;
  label: string;
  descripcion: string;
}

interface NotaModalProps {
  visible: boolean;
  onClose: () => void;
  tipo: 'credito' | 'debito';
  comprobante?: {
    id: number;
    serie: string;
    numero: string;
    cliente_nombre: string;
    total: number;
  } | null;
  onSubmit: (data: { motivo: string; motivoTexto: string; monto: string; tipoNota: string }) => Promise<void>;
  token?: string | null;
}

export function NotaModal({ visible, onClose, tipo, comprobante, onSubmit, token }: NotaModalProps) {
  const [tipoNota, setTipoNota] = useState('');
  const [motivoTexto, setMotivoTexto] = useState('');
  const [montoInput, setMontoInput] = useState('');
  const monto = tipo === 'credito' ? String(comprobante?.total ?? 0) : montoInput;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [motivos, setMotivos] = useState<TipoNota[]>([]);
  const [loadingMotivos, setLoadingMotivos] = useState(false);
  const [showMotivosDropdown, setShowMotivosDropdown] = useState(false);

  const titulo = tipo === 'credito' ? 'Nota de Crédito' : 'Nota de Débito';
  const color = tipo === 'credito' ? '#EA580C' : '#16A34A';
  const bgColor = tipo === 'credito' ? 'bg-orange-50' : 'bg-green-50';

  // Cargar motivos cuando el modal se abre
  useEffect(() => {
    if (visible && token) {
      fetchMotivos();
    }
    return () => {
      setTipoNota('');
      setMotivoTexto('');
      setMontoInput('');
      setError('');
    };
  }, [visible, tipo, token]);

  const fetchMotivos = async () => {
    const endpoint = tipo === 'credito' 
      ? '/comprobantes/tipos-nota-credito'
      : '/comprobantes/tipos-nota-debito';
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    
    try {
      setLoadingMotivos(true);
      console.log('Fetching from:', fullUrl);
      
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Motivos loaded successfully:', data.length);
      setMotivos(data);
      setError('');
    } catch (err) {
      console.error('Error cargando motivos:', err);
      setError('Error al cargar los motivos');
      setMotivos([]);
    } finally {
      setLoadingMotivos(false);
    }
  };

  const handleSubmit = async () => {
    setError('');

    if (!tipoNota) {
      setError('Selecciona un motivo');
      return;
    }

    if (!motivoTexto.trim()) {
      setError('Ingresa el motivo de la nota');
      return;
    }

    if (tipo === 'debito' && (!montoInput.trim() || isNaN(Number(montoInput)) || Number(montoInput) <= 0)) {
      setError('Ingresa un monto válido');
      return;
    }

    try {
      setLoading(true);
      const selectedMotivo = motivos.find((m) => m.value === tipoNota);
      await onSubmit({
        motivo: selectedMotivo?.label || '',
        motivoTexto: motivoTexto.trim(),
        monto,
        tipoNota
      });
      setTipoNota('');
      setMotivoTexto('');
      setMontoInput('');
      onClose();
    } catch (err) {
      setError('Error al crear la nota');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectedMotivo = motivos.find((m) => m.value === tipoNota);

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 bg-white border-b border-gray-200">
          <View className="flex-row items-center gap-3">
            <Ionicons
              name={tipo === 'credito' ? 'remove-circle-outline' : 'add-circle-outline'}
              size={28}
              color={color}
            />
            <View>
              <Text className="text-lg font-bold text-gray-900">{titulo}</Text>
              <Text className="text-xs text-gray-500">
                {comprobante?.serie}-{comprobante?.numero}
              </Text>
            </View>
          </View>
          <Pressable onPress={onClose} className="p-2">
            <Ionicons name="close" size={24} color="#666" />
          </Pressable>
        </View>

        <ScrollView className="flex-1 p-4">
          {/* Información del comprobante */}
          <View className={`${bgColor} rounded-xl p-4 mb-6 border border-gray-200`}>
            <Text className="text-sm text-gray-600 mb-2">Comprobante Original</Text>
            <Text className="text-base font-bold text-gray-900 mb-1">{comprobante?.cliente_nombre}</Text>
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-gray-600">Monto original:</Text>
              <Text className="text-lg font-bold text-blue-600">S/ {Number(comprobante?.total).toFixed(2)}</Text>
            </View>
          </View>

          {/* Motivo - Dropdown */}
          <View className="mb-6">
            <Text className="text-sm font-semibold text-gray-700 mb-3">Motivo</Text>
            
            {loadingMotivos ? (
              <View className="bg-white border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-center">
                <ActivityIndicator color="#2563A8" size="small" />
                <Text className="text-gray-600 ml-2">Cargando motivos...</Text>
              </View>
            ) : (
              <>
                <Pressable
                  onPress={() => setShowMotivosDropdown(!showMotivosDropdown)}
                  className="bg-white border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                >
                  <Text className={selectedMotivo ? 'text-gray-900 font-semibold' : 'text-gray-500'}>
                    {selectedMotivo ? selectedMotivo.label : 'Selecciona un motivo...'}
                  </Text>
                  <Ionicons 
                    name={showMotivosDropdown ? 'chevron-up' : 'chevron-down'} 
                    size={20} 
                    color="#666" 
                  />
                </Pressable>

                {/* Dropdown Menu */}
                {showMotivosDropdown && (
                  <View className="bg-white border border-gray-300 rounded-lg shadow-lg mt-2 max-h-64 border-t-0 rounded-t-none">
                    <ScrollView nestedScrollEnabled={true} scrollEnabled={true}>
                      {motivos.map((item) => (
                        <Pressable
                          key={item.value}
                          onPress={() => {
                            setTipoNota(item.value);
                            setShowMotivosDropdown(false);
                          }}
                          className={`px-4 py-3 border-b border-gray-100 ${
                            tipoNota === item.value ? 'bg-blue-50' : 'bg-white'
                          }`}
                        >
                          <Text className={`font-semibold ${tipoNota === item.value ? 'text-blue-700' : 'text-gray-900'}`}>
                            {item.label}
                          </Text>
                          <Text className="text-xs text-gray-600 mt-1">{item.descripcion}</Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Descripción del motivo seleccionado */}
                {selectedMotivo && (
                  <View className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
                    <Text className="text-xs text-blue-700">{selectedMotivo.descripcion}</Text>
                  </View>
                )}
              </>
            )}
          </View>

          {/* Motivo de la Nota */}
          <View className="mb-6">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Motivo de la Nota <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              placeholder="Describe el motivo de la nota..."
              placeholderTextColor="#9CA3AF"
              value={motivoTexto}
              onChangeText={setMotivoTexto}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 text-sm"
              style={{ minHeight: 80 }}
            />
          </View>

          {/* Monto */}
          <View className="mb-6">
            <Text className="text-sm font-semibold text-gray-700 mb-2">Monto</Text>
            {tipo === 'credito' ? (
              <>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                  <Text className="text-lg font-bold text-gray-500">S/</Text>
                  <Text className="flex-1 px-2 text-gray-900 text-lg font-semibold">
                    {Number(monto).toFixed(2)}
                  </Text>
                  <Ionicons name="lock-closed-outline" size={16} color="#9CA3AF" />
                </View>
                <Text className="text-xs text-gray-400 mt-1">Se anulará el monto completo del comprobante</Text>
              </>
            ) : (
              <>
                <View className="flex-row items-center bg-white border border-gray-300 rounded-lg px-4">
                  <Text className="text-lg font-bold text-gray-600">S/</Text>
                  <TextInput
                    placeholder="0.00"
                    placeholderTextColor="#999"
                    value={montoInput}
                    onChangeText={setMontoInput}
                    keyboardType="decimal-pad"
                    className="flex-1 py-3 px-2 text-gray-900 text-lg font-semibold"
                  />
                </View>
                {montoInput ? (
                  <Text className="text-xs text-gray-500 mt-1">
                    Se agregará S/ {Number(montoInput).toFixed(2)} al comprobante
                  </Text>
                ) : null}
              </>
            )}
          </View>

          {/* Error */}
          {error && (
            <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6 flex-row items-center gap-2">
              <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
              <Text className="text-red-600 text-sm flex-1">{error}</Text>
            </View>
          )}
        </ScrollView>

        {/* Botones */}
        <View className="px-4 py-4 bg-white border-t border-gray-200 flex-row gap-3">
          <Pressable
            onPress={onClose}
            disabled={loading}
            className="flex-1 py-3 bg-gray-100 rounded-xl"
          >
            <Text className="text-center font-bold text-gray-700">Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={handleSubmit}
            disabled={loading}
            className={`flex-1 py-3 rounded-xl flex-row items-center justify-center gap-2 ${
              loading ? 'bg-gray-300' : `bg-[${color}]`
            }`}
            style={{ backgroundColor: color }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons
                  name={tipo === 'credito' ? 'remove-circle-outline' : 'add-circle-outline'}
                  size={20}
                  color="#fff"
                />
                <Text className="font-bold text-white">Crear {titulo}</Text>
              </>
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
