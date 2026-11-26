import type { Note } from '@/types';

/** Minúsculas e sem acentos, para busca tolerante ("Café" encontra "cafe"). */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function byOrder(a: Note, b: Note): number {
  return a.order - b.order || b.updatedAt - a.updatedAt;
}

/** Separa as notas em fixadas e outras, cada grupo na ordem definida pelo usuário. */
export function splitNotes(notes: Note[]): { pinned: Note[]; others: Note[] } {
  const sorted = [...notes].sort(byOrder);
  return {
    pinned: sorted.filter((n) => n.pinned),
    others: sorted.filter((n) => !n.pinned),
  };
}

/** Notas que contêm o termo buscado; fixadas primeiro. Termo vazio retorna tudo. */
export function searchNotes(notes: Note[], query: string): Note[] {
  const q = normalize(query);
  const { pinned, others } = splitNotes(notes);
  const all = [...pinned, ...others];
  return q ? all.filter((n) => normalize(n.text).includes(q)) : all;
}

/** Primeira linha não vazia, usada como título curto (ex.: acessibilidade). */
export function noteTitle(text: string): string {
  const line = text.split('\n').find((l) => l.trim().length > 0);
  return line?.trim() ?? '';
}
