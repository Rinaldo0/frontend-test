import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppTheme } from '@/theme/use-app-theme';

type Props = { value: string; onChange: (text: string) => void };

export function SearchBar({ value, onChange }: Props) {
  const theme = useAppTheme();
  return (
    <View style={[styles.box, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={styles.icon}>🔍</Text>
      <TextInput
        testID="search-input"
        value={value}
        onChangeText={onChange}
        placeholder="Buscar notas"
        placeholderTextColor={theme.textMuted}
        style={[styles.input, { color: theme.text }]}
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="never"
      />
      {value.length > 0 && (
        <Pressable accessibilityLabel="Limpar busca" hitSlop={8} onPress={() => onChange('')}>
          <Text style={[styles.clear, { color: theme.textMuted }]}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    gap: 8,
  },
  icon: { fontSize: 14 },
  input: { flex: 1, paddingVertical: 10, fontSize: 16 },
  clear: { fontSize: 16, paddingHorizontal: 2 },
});
