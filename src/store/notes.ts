import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Note, NoteColor } from '@/types';

type NoteInput = { text: string; color: NoteColor; pinned?: boolean };
type NotePatch = Partial<Pick<Note, 'text' | 'color' | 'pinned'>>;

type NotesState = {
  notes: Note[];
  hydrated: boolean;
  addNote: (input: NoteInput) => string;
  updateNote: (id: string, patch: NotePatch) => void;
  removeNote: (id: string) => void;
  togglePin: (id: string) => void;
  /** Recebe os ids de uma seção na nova ordem (após arrastar). */
  reorder: (orderedIds: string[]) => void;
};

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Ordem que coloca a nota no topo da seção indicada. */
function topOrder(notes: Note[], pinned: boolean): number {
  const section = notes.filter((n) => n.pinned === pinned);
  return section.length ? Math.min(...section.map((n) => n.order)) - 1 : 0;
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: [],
      hydrated: false,

      addNote: ({ text, color, pinned = false }) => {
        const id = newId();
        const now = Date.now();
        set((s) => ({
          notes: [
            ...s.notes,
            { id, text, color, pinned, order: topOrder(s.notes, pinned), createdAt: now, updatedAt: now },
          ],
        }));
        return id;
      },

      updateNote: (id, patch) => {
        const current = get().notes.find((n) => n.id === id);
        if (!current) return;
        const pinChanged = patch.pinned !== undefined && patch.pinned !== current.pinned;
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? {
                  ...n,
                  ...patch,
                  order: pinChanged ? topOrder(s.notes, patch.pinned!) : n.order,
                  updatedAt: Date.now(),
                }
              : n,
          ),
        }));
      },

      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      togglePin: (id) => {
        const note = get().notes.find((n) => n.id === id);
        if (note) get().updateNote(id, { pinned: !note.pinned });
      },

      reorder: (orderedIds) => {
        const position = new Map(orderedIds.map((id, i) => [id, i]));
        set((s) => ({
          notes: s.notes.map((n) => (position.has(n.id) ? { ...n, order: position.get(n.id)! } : n)),
        }));
      },
    }),
    {
      name: 'postit-notes',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ notes: s.notes }),
      onRehydrateStorage: () => () => {
        useNotesStore.setState({ hydrated: true });
      },
    },
  ),
);

// Hospedeiros web (ex.: uma prévia embutida) podem guardar as notas em outro lugar e, depois que o
// app já iniciou, pedir que a store releia o armazenamento. Antes de a store existir não é preciso:
// ela lê o armazenamento já atualizado ao iniciar.
if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('postit:rehydrate', () => {
    void useNotesStore.persist.rehydrate();
  });
  (window as unknown as { __postitStoreReady?: boolean }).__postitStoreReady = true;
}
