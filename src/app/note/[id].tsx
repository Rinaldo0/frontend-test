import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ColorPicker } from '@/components/color-picker';
import { useNotesStore } from '@/store/notes';
import { useAppTheme } from '@/theme/use-app-theme';
import type { NoteColor } from '@/types';

function confirmDelete(onConfirm: () => void) {
  const title = 'Excluir nota?';
  const message = 'Esta ação não pode ser desfeita.';
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function NoteScreen() {
  const hydrated = useNotesStore((s) => s.hydrated);
  const { id } = useLocalSearchParams<{ id: string }>();
  // Espera os dados salvos carregarem para iniciar o editor com o conteúdo certo.
  return hydrated ? <NoteEditor routeId={id} /> : null;
}

function NoteEditor({ routeId }: { routeId: string }) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { addNote, updateNote, removeNote } = useNotesStore.getState();

  const initial = useNotesStore.getState().notes.find((n) => n.id === routeId);
  const [noteId, setNoteId] = useState<string | null>(initial?.id ?? null);
  const note = useNotesStore((s) => (noteId ? s.notes.find((n) => n.id === noteId) : undefined));
  const [text, setText] = useState(initial?.text ?? '');
  const [draftColor, setDraftColor] = useState<NoteColor>('yellow');
  const [draftPinned, setDraftPinned] = useState(false);

  const color = note?.color ?? draftColor;
  const pinned = note?.pinned ?? draftPinned;

  // Ao sair do editor, uma nota que ficou vazia é descartada.
  const idOnExit = useRef(noteId);
  useEffect(() => {
    idOnExit.current = noteId;
  }, [noteId]);
  useEffect(
    () => () => {
      const id = idOnExit.current;
      const saved = id ? useNotesStore.getState().notes.find((n) => n.id === id) : undefined;
      if (saved && !saved.text.trim()) removeNote(saved.id);
    },
    [removeNote],
  );

  const onChangeText = (value: string) => {
    setText(value);
    if (noteId) updateNote(noteId, { text: value });
    else if (value.trim()) setNoteId(addNote({ text: value, color, pinned }));
  };

  const onChangeColor = (value: NoteColor) => {
    if (noteId) updateNote(noteId, { color: value });
    else setDraftColor(value);
  };

  const onTogglePin = () => {
    if (noteId) updateNote(noteId, { pinned: !pinned });
    else setDraftPinned(!pinned);
  };

  const onDelete = () =>
    confirmDelete(() => {
      if (noteId) removeNote(noteId);
      idOnExit.current = null;
      router.back();
    });

  if (routeId !== 'new' && !initial) {
    return (
      <View style={[styles.missing, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.textMuted }}>Esta nota não existe mais.</Text>
      </View>
    );
  }

  const background = theme.note[color];

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: background },
          headerTintColor: theme.noteText,
          headerRight: () => (
            <View style={styles.actions}>
              <Pressable
                testID="toggle-pin"
                accessibilityRole="button"
                accessibilityLabel={pinned ? 'Desafixar nota' : 'Fixar nota'}
                hitSlop={8}
                onPress={onTogglePin}
                style={{ opacity: pinned ? 1 : 0.4 }}>
                <Text style={styles.actionIcon}>📌</Text>
              </Pressable>
              <Pressable
                testID="delete-note"
                accessibilityRole="button"
                accessibilityLabel="Excluir nota"
                hitSlop={8}
                onPress={onDelete}>
                <Text style={styles.actionIcon}>🗑️</Text>
              </Pressable>
            </View>
          ),
        }}
      />

      <TextInput
        testID="note-input"
        value={text}
        onChangeText={onChangeText}
        placeholder="Escreva sua nota…"
        placeholderTextColor={theme.scheme === 'dark' ? '#ffffff80' : '#00000066'}
        multiline
        autoFocus={!initial}
        textAlignVertical="top"
        style={[styles.input, { color: theme.noteText }]}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <ColorPicker value={color} onChange={onChangeColor} />
        {note && (
          <Text style={[styles.meta, { color: theme.noteText }]}>
            Editada em {new Date(note.updatedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
          </Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 20, paddingHorizontal: 8 },
  actionIcon: { fontSize: 20 },
  input: {
    flex: 1,
    fontSize: 18,
    lineHeight: 26,
    padding: 20,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  footer: { paddingTop: 12, gap: 10, alignItems: 'center' },
  meta: { fontSize: 12, opacity: 0.6 },
});
