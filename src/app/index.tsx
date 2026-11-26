import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Sortable, { type SortableGridRenderItem } from 'react-native-sortables';

import { EmptyState } from '@/components/empty-state';
import { NoteCard } from '@/components/note-card';
import { SearchBar } from '@/components/search-bar';
import { useNotesStore } from '@/store/notes';
import { useAppTheme } from '@/theme/use-app-theme';
import type { Note } from '@/types';
import { searchNotes, splitNotes } from '@/utils/notes';

function openNote(id: string) {
  router.push({ pathname: '/note/[id]', params: { id } });
}

function tapFeedback() {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

const renderNote: SortableGridRenderItem<Note> = ({ item }) => (
  <Sortable.Touchable onTap={() => openNote(item.id)}>
    <NoteCard note={item} />
  </Sortable.Touchable>
);

export default function BoardScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const notes = useNotesStore((s) => s.notes);
  const hydrated = useNotesStore((s) => s.hydrated);
  const reorder = useNotesStore((s) => s.reorder);
  const [query, setQuery] = useState('');

  const searching = query.trim().length > 0;
  const { pinned, others } = useMemo(() => splitNotes(notes), [notes]);
  const results = useMemo(() => searchNotes(notes, query), [notes, query]);

  const grid = useCallback(
    (data: Note[], sortEnabled: boolean) => (
      <Sortable.Grid
        data={data}
        columns={2}
        rowGap={18}
        columnGap={16}
        keyExtractor={(n) => n.id}
        renderItem={renderNote}
        sortEnabled={sortEnabled}
        scrollableRef={scrollRef}
        autoScrollEnabled
        activeItemScale={1.06}
        onDragStart={tapFeedback}
        onDragEnd={({ data: next }) => reorder(next.map((n) => n.id))}
      />
    ),
    [reorder, scrollRef],
  );

  const sectionTitle = (label: string) => (
    <Text style={[styles.section, { color: theme.textMuted }]}>{label}</Text>
  );

  const visibleCount = searching ? results.length : notes.length;

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
        keyboardShouldPersistTaps="handled">
        <SearchBar value={query} onChange={setQuery} />

        {hydrated && visibleCount === 0 && <EmptyState searching={searching} />}

        {searching
          ? results.length > 0 && grid(results, false)
          : (
            <>
              {pinned.length > 0 && (
                <>
                  {sectionTitle('Fixadas')}
                  {grid(pinned, true)}
                </>
              )}
              {others.length > 0 && (
                <>
                  {pinned.length > 0 && sectionTitle('Outras')}
                  {grid(others, true)}
                </>
              )}
            </>
          )}
      </Animated.ScrollView>

      <Pressable
        testID="add-note"
        accessibilityRole="button"
        accessibilityLabel="Nova nota"
        onPress={() => openNote('new')}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.accent,
            shadowColor: theme.shadow,
            bottom: insets.bottom + 24,
            opacity: pressed ? 0.85 : 1,
          },
        ]}>
        <Text style={[styles.fabText, { color: theme.onAccent }]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 16, width: '100%', maxWidth: 720, alignSelf: 'center' },
  section: { fontSize: 13, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginTop: 4 },
  fab: {
    position: 'absolute',
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  fabText: { fontSize: 34, lineHeight: 38, fontWeight: '400' },
});
