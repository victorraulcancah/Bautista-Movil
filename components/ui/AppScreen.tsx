import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface Props {
  title: string;
  children: React.ReactNode;
  loading?: boolean;
  onBack?: boolean;
  rightAction?: React.ReactNode;
}

export function AppScreen({ title, children, loading, onBack, rightAction }: Props) {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center bg-primary px-4 py-3 gap-3">
        {onBack && (
          <Pressable onPress={() => router.back()} className="p-1">
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
        )}
        <Text className="flex-1 text-white text-base font-bold">{title}</Text>
        {rightAction}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1A56A0" />
        </View>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}
