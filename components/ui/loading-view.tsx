import { View, Text, ActivityIndicator } from 'react-native';

interface LoadingViewProps {
  message?: string;
}

export function LoadingView({ message = "Cargando..." }: LoadingViewProps) {
  return (
    <View className="flex-1 justify-center items-center gap-3">
      <ActivityIndicator size="large" color="#4A90D9" />
      <Text className="text-sm text-gray-600">{message}</Text>
    </View>
  );
}
