import { View, Text, Pressable, Modal, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface PdfModalProps {
  visible: boolean;
  onClose: () => void;
  comprobante?: {
    serie: string;
    numero: string;
    cliente_nombre: string;
  } | null;
  pdfUrl: string;
}

export function PdfModal({ visible, onClose, comprobante, pdfUrl }: PdfModalProps) {
  const handleOpenPdf = () => {
    if (pdfUrl) {
      Linking.openURL(pdfUrl);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View className="flex-1 bg-black/90">
        {/* Header */}
        <SafeAreaView className="bg-black/50">
          <View className="flex-row items-center justify-between px-4 py-3">
            <Text className="text-white font-bold text-lg">
              {comprobante?.serie}-{comprobante?.numero}
            </Text>
            <View className="flex-row gap-2">
              <Pressable onPress={handleOpenPdf} className="p-2 bg-white/20 rounded-lg">
                <Ionicons name="open-outline" size={24} color="#fff" />
              </Pressable>
              <Pressable onPress={onClose} className="p-2 bg-white/20 rounded-lg">
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>

        {/* Contenido */}
        <View className="flex-1 items-center justify-center p-4">
          <View className="bg-white rounded-2xl p-6 items-center w-full max-w-sm">
            <Ionicons name="document-text" size={64} color="#9333EA" />
            <Text className="text-xl font-bold text-gray-900 mt-4 mb-2 text-center">
              Comprobante Electrónico
            </Text>
            <Text className="text-sm text-gray-600 text-center mb-6">
              {comprobante?.cliente_nombre}
            </Text>
            <Pressable
              onPress={handleOpenPdf}
              className="w-full py-3 bg-purple-600 rounded-xl flex-row items-center justify-center gap-2"
            >
              <Ionicons name="download-outline" size={20} color="#fff" />
              <Text className="text-white font-bold">Abrir PDF</Text>
            </Pressable>
            <Text className="text-xs text-gray-500 mt-4 text-center">
              El PDF se abrirá en tu navegador o aplicación de PDF predeterminada
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}
