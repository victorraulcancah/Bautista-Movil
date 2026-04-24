import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  onBackPress?: () => void;
  rightAction?: React.ReactNode;
}

export function ScreenHeader({ title, showBack = true, onBackPress, rightAction }: ScreenHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View className="flex-row items-center bg-[#4A90D9] px-4 py-4 gap-3">
      {showBack && (
        <Pressable onPress={handleBack} className="p-1">
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </Pressable>
      )}
      <Text className="text-lg font-bold text-white flex-1">{title}</Text>
      {rightAction}
    </View>
  );
}
