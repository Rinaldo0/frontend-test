import type { NoteColor } from '@/types';

export type Scheme = 'light' | 'dark';

export const NOTE_COLORS: NoteColor[] = ['yellow', 'pink', 'blue', 'green', 'orange', 'purple'];

export const NOTE_COLOR_LABELS: Record<NoteColor, string> = {
  yellow: 'Amarelo',
  pink: 'Rosa',
  blue: 'Azul',
  green: 'Verde',
  orange: 'Laranja',
  purple: 'Roxo',
};

const notePalette: Record<Scheme, Record<NoteColor, string>> = {
  light: {
    yellow: '#FFF176',
    pink: '#F8BBD0',
    blue: '#B3E5FC',
    green: '#C5E1A5',
    orange: '#FFCC80',
    purple: '#D1C4E9',
  },
  dark: {
    yellow: '#5C5420',
    pink: '#5E2E3E',
    blue: '#1F4A5C',
    green: '#34482A',
    orange: '#5E4220',
    purple: '#3F3557',
  },
};

const tokens = {
  light: {
    background: '#F4EFE6',
    surface: '#FFFFFF',
    border: '#E2DACB',
    text: '#2B2B2B',
    textMuted: '#7A7265',
    noteText: '#2B2B2B',
    accent: '#F2B705',
    onAccent: '#2B2B2B',
    danger: '#C62828',
    shadow: '#000000',
  },
  dark: {
    background: '#1C1B19',
    surface: '#2A2926',
    border: '#3A3834',
    text: '#EDEAE4',
    textMuted: '#A39D92',
    noteText: '#F2EFE9',
    accent: '#F2B705',
    onAccent: '#1C1B19',
    danger: '#EF5350',
    shadow: '#000000',
  },
};

export type AppTheme = (typeof tokens)['light'] & {
  scheme: Scheme;
  note: Record<NoteColor, string>;
};

export function getTheme(scheme: Scheme): AppTheme {
  return { ...tokens[scheme], scheme, note: notePalette[scheme] };
}
