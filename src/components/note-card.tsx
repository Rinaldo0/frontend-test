import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/use-app-theme';
import type { Note } from '@/types';
import { noteTitle } from '@/utils/notes';

/** Inclinação leve e estável por nota, para o visual de post-it colado à mão. */
function tiltFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return `${((Math.abs(h) % 5) - 2) * 0.8}deg`;
}

type Props = { note: Note };

export const NoteCard = memo(function NoteCard({ note }: Props) {
  const theme = useAppTheme();
  return (
    <View
      testID={`note-${note.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${note.pinned ? 'Nota fixada: ' : 'Nota: '}${noteTitle(note.text)}`}
      style={[
        styles.card,
        {
          backgroundColor: theme.note[note.color],
          shadowColor: theme.shadow,
          transform: [{ rotate: tiltFor(note.id) }],
        },
      ]}>
      {note.pinned && <Text style={styles.pin}>📌</Text>}
      <Text style={[styles.text, { color: theme.noteText }]} numberOfLines={8}>
        {note.text}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1,
    borderRadius: 4,
    padding: 14,
    paddingTop: 18,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 4,
    overflow: 'hidden',
  },
  pin: { position: 'absolute', top: 2, right: 6, fontSize: 16 },
  text: { fontSize: 15, lineHeight: 21 },
});
