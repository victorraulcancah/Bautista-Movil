import { Pressable, Text, View } from 'react-native';

export interface TabItem {
  key: string;
  label: string;
  count?: number;
}

interface Props {
  tabs: TabItem[];
  active: string;
  onChange: (key: string) => void;
}

export function TabSwitcher({ tabs, active, onChange }: Props) {
  return (
    <View className="flex-row bg-white border-b border-gray-200">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            className={`flex-1 py-3 items-center border-b-2 ${isActive ? 'border-primary-600' : 'border-transparent'}`}>
            <Text className={`text-sm font-semibold ${isActive ? 'text-primary-600' : 'text-gray-400'}`}>
              {tab.label}{tab.count !== undefined ? ` (${tab.count})` : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
