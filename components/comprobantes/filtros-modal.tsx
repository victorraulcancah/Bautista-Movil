import { View, Text, Pressable, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FiltrosModalProps {
  visible: boolean;
  onClose: () => void;
  tipoFilter: string;
  onTipoChange: (tipo: string) => void;
  estadoFilter: string;
  onEstadoChange: (estado: string) => void;
  onClearFilters: () => void;
  activeTab: 'comprobantes' | 'credito' | 'debito';
}

export function FiltrosModal({
  visible,
  onClose,
  tipoFilter,
  onTipoChange,
  estadoFilter,
  onEstadoChange,
  onClearFilters,
  activeTab,
}: FiltrosModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl p-6 max-h-[80%]">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-xl font-bold text-gray-900">Filtros</Text>
            <Pressable onPress={onClose} className="p-2">
              <Ionicons name="close" size={24} color="#666" />
            </Pressable>
          </View>

          {/* Filtro por Tipo (solo para comprobantes) */}
          {activeTab === 'comprobantes' && (
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-3">Tipo de Documento</Text>
              <View className="flex-row flex-wrap gap-2">
                {[
                  { value: 'todos', label: 'Todos' },
                  { value: 'boleta', label: 'Boleta' },
                  { value: 'factura', label: 'Factura' },
                ].map((tipo) => (
                  <Pressable
                    key={tipo.value}
                    onPress={() => onTipoChange(tipo.value)}
                    className={`px-4 py-2 rounded-lg ${
                      tipoFilter === tipo.value ? 'bg-[#00a65a]' : 'bg-gray-100'
                    }`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        tipoFilter === tipo.value ? 'text-white' : 'text-gray-700'
                      }`}
                    >
                      {tipo.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Filtro por Estado */}
          <View className="mb-6">
            <Text className="text-sm font-semibold text-gray-700 mb-3">Estado</Text>
            <View className="flex-row flex-wrap gap-2">
              {[
                { value: 'todos', label: 'Todos', color: 'bg-gray-100', textColor: 'text-gray-700' },
                { value: 'aceptado', label: 'Aceptado', color: 'bg-green-100', textColor: 'text-green-700' },
                { value: 'generado', label: 'Generado', color: 'bg-blue-100', textColor: 'text-blue-700' },
                { value: 'rechazado', label: 'Rechazado', color: 'bg-red-100', textColor: 'text-red-700' },
              ].map((estado) => (
                <Pressable
                  key={estado.value}
                  onPress={() => onEstadoChange(estado.value)}
                  className={`px-4 py-2 rounded-lg border-2 ${
                    estadoFilter === estado.value
                      ? 'border-[#2563A8] ' + estado.color
                      : 'border-transparent ' + estado.color
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      estadoFilter === estado.value ? 'text-[#2563A8]' : estado.textColor
                    }`}
                  >
                    {estado.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Botones de acción */}
          <View className="flex-row gap-3 mt-4">
            <Pressable onPress={onClearFilters} className="flex-1 py-3 bg-gray-100 rounded-xl">
              <Text className="text-center font-bold text-gray-700">Limpiar</Text>
            </Pressable>
            <Pressable onPress={onClose} className="flex-1 py-3 bg-[#2563A8] rounded-xl">
              <Text className="text-center font-bold text-white">Aplicar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
