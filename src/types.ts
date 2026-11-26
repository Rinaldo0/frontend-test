export type NoteColor = 'yellow' | 'pink' | 'blue' | 'green' | 'orange' | 'purple';

export type Note = {
  id: string;
  text: string;
  color: NoteColor;
  pinned: boolean;
  /** Posição dentro da sua seção (fixadas / outras). Menor aparece primeiro. */
  order: number;
  createdAt: number;
  updatedAt: number;
};
