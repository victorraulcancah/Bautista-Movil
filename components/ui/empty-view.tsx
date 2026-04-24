import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EmptyViewProps {
  icon?: keyof typeof Ionicons.glyphMap;
  message: string;
}

export function EmptyView({ icon = "folder-open-outline", message }: EmptyViewProps) {
  return (
    <View className="flex-1 justify-center items-center py-16 gap-3">
      <Ionicons name={icon} size={64} color="#ccc" />
      <Text className="text-sm text-gray-500">{message}</Text>
    </View>
  );
}
