import { Stack, useCanGoBack, useLocalSearchParams } from 'expo-router';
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
import { goToBoard } from '@/utils/navigation';

const DELETE_TITLE = 'Excluir nota?';
const DELETE_MESSAGE = 'Esta ação não pode ser desfeita.';

function BoardButton({ color }: { color: string }) {
  return (
    <Pressable
      testID="back-to-board"
      accessibilityRole="button"
      accessibilityLabel="Voltar ao mural"
      hitSlop={10}
      onPress={goToBoard}
      style={styles.boardButton}>
      <Text style={[styles.boardButtonText, { color }]}>‹ Mural</Text>
    </Pressable>
  );
}

export default function NoteScreen() {
  const theme = useAppTheme();
  const hydrated = useNotesStore((s) => s.hydrated);
  const { id } = useLocalSearchParams<{ id: string }>();
  // Aberta direto (link, recarga da página) não há mural por baixo e o botão "voltar" padrão some:
  // nesse caso mostramos um próprio, para a tela nunca ser um beco sem saída.
  const canGoBack = useCanGoBack();

  return (
    <>
      <Stack.Screen
        options={{ headerLeft: canGoBack ? undefined : () => <BoardButton color={theme.noteText} /> }}
      />
      {/* Espera os dados salvos carregarem para iniciar o editor com o conteúdo certo. */}
      {hydrated ? (
        <NoteEditor routeId={id} />
      ) : (
        <View style={[styles.flex, { backgroundColor: theme.background }]} />
      )}
    </>
  );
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
  // Na web a confirmação é feita na própria tela (diálogos do navegador podem estar bloqueados).
  const [confirmingDelete, setConfirmingDelete] = useState(false);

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

  // A nota já é gravada a cada alteração; "Salvar" confirma e volta ao mural.
  const onSave = () => {
    if (noteId && !text.trim()) {
      removeNote(noteId);
      idOnExit.current = null;
    }
    goToBoard();
  };

  const deleteNote = () => {
    if (noteId) removeNote(noteId);
    idOnExit.current = null;
    goToBoard();
  };

  const onDelete = () => {
    if (Platform.OS === 'web') {
      setConfirmingDelete(true);
      return;
    }
    Alert.alert(DELETE_TITLE, DELETE_MESSAGE, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: deleteNote },
    ]);
  };

  if (routeId !== 'new' && !initial) {
    return (
      <View style={[styles.missing, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.textMuted }}>Esta nota não existe mais.</Text>
        <Pressable
          testID="back-to-board-missing"
          accessibilityRole="button"
          onPress={goToBoard}
          style={[styles.missingButton, { backgroundColor: theme.accent }]}>
          <Text style={{ color: theme.onAccent, fontWeight: '600' }}>Voltar ao mural</Text>
        </Pressable>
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
              <Pressable
                testID="save-note"
                accessibilityRole="button"
                accessibilityLabel="Salvar nota"
                hitSlop={6}
                onPress={onSave}
                style={[styles.saveButton, { backgroundColor: theme.noteText }]}>
                <Text style={[styles.saveText, { color: background }]}>Salvar</Text>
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

      {confirmingDelete && (
        <View
          testID="confirm-delete"
          accessibilityRole="alert"
          style={[styles.confirm, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.confirmText}>
            <Text style={[styles.confirmTitle, { color: theme.text }]}>{DELETE_TITLE}</Text>
            <Text style={{ color: theme.textMuted }}>{DELETE_MESSAGE}</Text>
          </View>
          <View style={styles.confirmButtons}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setConfirmingDelete(false)}
              style={[styles.confirmButton, { borderColor: theme.border }]}>
              <Text style={{ color: theme.text }}>Cancelar</Text>
            </Pressable>
            <Pressable
              testID="confirm-delete-yes"
              accessibilityRole="button"
              onPress={deleteNote}
              style={[styles.confirmButton, { backgroundColor: theme.danger, borderColor: theme.danger }]}>
              <Text style={styles.confirmDanger}>Excluir</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <ColorPicker value={color} onChange={onChangeColor} />
        <Text testID="save-status" style={[styles.meta, { color: theme.noteText }]}>
          {note
            ? `Salvo automaticamente · ${new Date(note.updatedAt).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })}`
            : 'Escreva algo para criar a nota'}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  missingButton: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  boardButton: { paddingHorizontal: 8, paddingVertical: 6 },
  boardButtonText: { fontSize: 17, fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 8 },
  actionIcon: { fontSize: 20 },
  saveButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 18 },
  saveText: { fontSize: 15, fontWeight: '700' },
  input: {
    flex: 1,
    fontSize: 18,
    lineHeight: 26,
    padding: 20,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    outlineWidth: 0,
  },
  footer: { paddingTop: 12, gap: 10, alignItems: 'center' },
  meta: { fontSize: 13, opacity: 0.7 },
  confirm: {
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    width: 'auto',
    maxWidth: 688,
    alignSelf: 'stretch',
  },
  confirmText: { flexGrow: 1, flexShrink: 1, gap: 2 },
  confirmTitle: { fontSize: 16, fontWeight: '600' },
  confirmButtons: { flexDirection: 'row', gap: 8 },
  confirmButton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1 },
  confirmDanger: { color: '#FFFFFF', fontWeight: '600' },
});
