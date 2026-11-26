import type { Note } from '@/types';
import { normalize, noteTitle, searchNotes, splitNotes } from '@/utils/notes';

const note = (id: string, text: string, extra: Partial<Note> = {}): Note => ({
  id,
  text,
  color: 'yellow',
  pinned: false,
  order: 0,
  createdAt: 0,
  updatedAt: 0,
  ...extra,
});

describe('utils/notes', () => {
  it('normaliza acentos e maiúsculas', () => {
    expect(normalize('  Café com PÃO ')).toBe('cafe com pao');
  });

  it('separa fixadas e outras respeitando a ordem', () => {
    const notes = [
      note('a', 'A', { order: 2 }),
      note('b', 'B', { order: 1, pinned: true }),
      note('c', 'C', { order: 0 }),
      note('d', 'D', { order: 0, pinned: true }),
    ];
    const { pinned, others } = splitNotes(notes);
    expect(pinned.map((n) => n.id)).toEqual(['d', 'b']);
    expect(others.map((n) => n.id)).toEqual(['c', 'a']);
  });

  it('busca sem acento e com fixadas primeiro', () => {
    const notes = [
      note('a', 'Comprar café'),
      note('b', 'Reunião às 10h'),
      note('c', 'Cafezinho', { pinned: true }),
    ];
    expect(searchNotes(notes, 'CAFE').map((n) => n.id)).toEqual(['c', 'a']);
    expect(searchNotes(notes, 'reuniao').map((n) => n.id)).toEqual(['b']);
    expect(searchNotes(notes, '   ')).toHaveLength(3);
  });

  it('usa a primeira linha não vazia como título', () => {
    expect(noteTitle('\n\n  Lista  \nleite')).toBe('Lista');
    expect(noteTitle('')).toBe('');
  });
});
