import { useState } from 'react';
import { View, Text, Pressable, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { API_BASE_URL } from '@/constants/api';

interface PdfModalProps {
  visible: boolean;
  onClose: () => void;
  comprobante?: {
    id: number;
    serie: string;
    numero: string;
    cliente_nombre: string;
    total: number;
  } | null;
  token: string | null;
}

export function PdfModal({ visible, onClose, comprobante, token }: PdfModalProps) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const handleOpenPdf = async () => {
    if (!comprobante || !token) return;
    setDownloading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/comprobantes/${comprobante.id}/pdf-base64`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      if (!response.ok) throw new Error(`Error ${response.status}`);

      const { filename, base64 } = await response.json();

      const fileUri = FileSystem.cacheDirectory + filename;
      await FileSystem.writeAsStringAsync(fileUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        dialogTitle: filename,
      });
    } catch (e) {
      setError('No se pudo abrir el PDF. Intenta de nuevo.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View className="flex-1 bg-black/80 items-center justify-center p-6">
        <View className="bg-white rounded-2xl p-6 items-center w-full max-w-sm">
          {/* Icono */}
          <View className="w-20 h-20 rounded-full bg-purple-100 items-center justify-center mb-4">
            <Ionicons name="document-text" size={40} color="#9333EA" />
          </View>

          {/* Info */}
          <Text className="text-xl font-bold text-gray-900 mb-1 text-center">
            Comprobante Electrónico
          </Text>
          <Text className="text-sm text-gray-500 text-center mb-1">
            {comprobante?.serie}-{String(comprobante?.numero ?? '').padStart(8, '0')}
          </Text>
          <Text className="text-sm font-semibold text-gray-700 text-center mb-6">
            {comprobante?.cliente_nombre}
          </Text>

          {/* Error */}
          {error ? (
            <View className="bg-red-50 border border-red-100 rounded-xl p-3 mb-4 w-full">
              <Text className="text-xs text-red-600 text-center">{error}</Text>
            </View>
          ) : null}

          {/* Botón abrir */}
          <Pressable
            onPress={handleOpenPdf}
            disabled={downloading}
            className="w-full py-3 bg-purple-600 rounded-xl flex-row items-center justify-center gap-2 mb-3"
          >
            {downloading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="download-outline" size={20} color="#fff" />
                <Text className="text-white font-bold">Abrir PDF</Text>
              </>
            )}
          </Pressable>

          <Pressable onPress={onClose} className="w-full py-2">
            <Text className="text-center text-sm text-gray-400">Cerrar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
