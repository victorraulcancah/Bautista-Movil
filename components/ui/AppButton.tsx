import { ActivityIndicator, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Variant = 'primary' | 'success' | 'danger' | 'outline';

const BG: Record<Variant, string> = {
  primary: 'bg-primary',
  success: 'bg-secondary',
  danger:  'bg-danger',
  outline: 'bg-white border border-gray-300',
};

const TEXT: Record<Variant, string> = {
  primary: 'text-white',
  success: 'text-white',
  danger:  'text-white',
  outline: 'text-gray-700',
};

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

export function AppButton({ label, onPress, variant = 'primary', loading, disabled, icon }: Props) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={`flex-row items-center justify-center rounded-xl h-12 px-5 gap-2 ${BG[variant]} ${isDisabled ? 'opacity-60' : ''}`}>
      {loading
        ? <ActivityIndicator size="small" color={variant === 'outline' ? '#374151' : '#fff'} />
        : icon
          ? <Ionicons name={icon} size={18} color={variant === 'outline' ? '#374151' : '#fff'} />
          : null}
      <Text className={`text-sm font-semibold ${TEXT[variant]}`}>{label}</Text>
    </Pressable>
  );
}
