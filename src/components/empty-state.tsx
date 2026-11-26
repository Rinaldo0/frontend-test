import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/use-app-theme';

export function EmptyState({ searching }: { searching: boolean }) {
  const theme = useAppTheme();
  return (
    <View style={styles.wrap} testID="empty-state">
      <View style={[styles.sticky, { backgroundColor: theme.note.yellow }]} />
      <Text style={[styles.title, { color: theme.text }]}>
        {searching ? 'Nenhuma nota encontrada' : 'Seu mural está vazio'}
      </Text>
      <Text style={[styles.body, { color: theme.textMuted }]}>
        {searching ? 'Tente outro termo de busca.' : 'Toque em + para colar seu primeiro post-it.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 32, gap: 8 },
  sticky: { width: 72, height: 72, borderRadius: 4, transform: [{ rotate: '-4deg' }], marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  body: { fontSize: 15, textAlign: 'center' },
});
