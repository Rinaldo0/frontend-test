import AsyncStorage from '@react-native-async-storage/async-storage';

import { useNotesStore } from '@/store/notes';
import { splitNotes } from '@/utils/notes';

const store = () => useNotesStore.getState();

beforeEach(() => {
  useNotesStore.setState({ notes: [] });
});

describe('store/notes', () => {
  it('cria notas novas no topo da seção', () => {
    const first = store().addNote({ text: 'primeira', color: 'yellow' });
    const second = store().addNote({ text: 'segunda', color: 'pink' });
    expect(splitNotes(store().notes).others.map((n) => n.id)).toEqual([second, first]);
    expect(store().notes.find((n) => n.id === second)?.color).toBe('pink');
  });

  it('edita texto e cor e atualiza a data', () => {
    const id = store().addNote({ text: 'a', color: 'yellow' });
    const before = store().notes[0].updatedAt;
    jest.spyOn(Date, 'now').mockReturnValue(before + 1000);
    store().updateNote(id, { text: 'b', color: 'blue' });
    jest.restoreAllMocks();
    expect(store().notes[0]).toMatchObject({ text: 'b', color: 'blue', updatedAt: before + 1000 });
  });

  it('exclui nota', () => {
    const id = store().addNote({ text: 'x', color: 'yellow' });
    store().removeNote(id);
    expect(store().notes).toHaveLength(0);
  });

  it('fixar move a nota para o topo das fixadas', () => {
    const a = store().addNote({ text: 'a', color: 'yellow' });
    const b = store().addNote({ text: 'b', color: 'yellow' });
    store().togglePin(a);
    store().togglePin(b);
    expect(splitNotes(store().notes).pinned.map((n) => n.id)).toEqual([b, a]);
    store().togglePin(a);
    const { pinned, others } = splitNotes(store().notes);
    expect(pinned.map((n) => n.id)).toEqual([b]);
    expect(others.map((n) => n.id)).toEqual([a]);
  });

  it('reordena uma seção sem afetar a outra', () => {
    const a = store().addNote({ text: 'a', color: 'yellow' });
    const b = store().addNote({ text: 'b', color: 'yellow' });
    const c = store().addNote({ text: 'c', color: 'yellow' });
    const p = store().addNote({ text: 'p', color: 'yellow', pinned: true });
    store().reorder([a, c, b]);
    const { pinned, others } = splitNotes(store().notes);
    expect(others.map((n) => n.id)).toEqual([a, c, b]);
    expect(pinned.map((n) => n.id)).toEqual([p]);
  });

  it('persiste as notas no AsyncStorage', async () => {
    store().addNote({ text: 'salva', color: 'green' });
    await new Promise((r) => setTimeout(r, 0));
    const raw = await AsyncStorage.getItem('postit-notes');
    expect(JSON.parse(raw!).state.notes[0]).toMatchObject({ text: 'salva', color: 'green' });
    expect(JSON.parse(raw!).state.hydrated).toBeUndefined();
  });
});
