import { Text, TextInput, TextInputProps, View } from 'react-native';

interface Props extends TextInputProps {
  label: string;
}

export function FormField({ label, ...props }: Props) {
  return (
    <View className="gap-1.5">
      <Text className="text-xs font-semibold text-gray-600">{label}</Text>
      <TextInput
        className="border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-gray-50"
        placeholderTextColor="#9CA3AF"
        {...props}
      />
    </View>
  );
}
