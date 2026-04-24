import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
}

export function EmptyState({ icon = 'document-outline', title, description }: Props) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16 gap-3">
      <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center">
        <Ionicons name={icon} size={30} color="#9CA3AF" />
      </View>
      <Text className="text-base font-semibold text-gray-700 text-center">{title}</Text>
      {description && (
        <Text className="text-sm text-gray-400 text-center">{description}</Text>
      )}
    </View>
  );
}
