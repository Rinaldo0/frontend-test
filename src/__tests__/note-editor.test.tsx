import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import NoteScreen from '@/app/note/[id]';
import { useNotesStore } from '@/store/notes';

const mockDismissTo = jest.fn();
let mockParamId = 'new';
let mockCanGoBack = true;
let mockScreens: { headerRight?: () => ReactNode; headerLeft?: () => ReactNode }[] = [];

jest.mock('expo-router', () => ({
  router: { dismissTo: (...args: unknown[]) => mockDismissTo(...args) },
  useCanGoBack: () => mockCanGoBack,
  Stack: {
    Screen: ({ options }: { options: object }) => {
      mockScreens.push(options);
      return null;
    },
  },
  useLocalSearchParams: () => ({ id: mockParamId }),
}));
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

/** Cabeçalho que o editor entrega ao navegador (o mock de Stack.Screen guarda as opções). */
const latest = (key: 'headerRight' | 'headerLeft') =>
  [...mockScreens].reverse().find((o) => typeof o[key] === 'function')?.[key];

beforeEach(() => {
  mockParamId = 'new';
  mockCanGoBack = true;
  mockScreens = [];
  mockDismissTo.mockClear();
  useNotesStore.setState({ notes: [], hydrated: true });
});

describe('editor de nota', () => {
  it('mostra que a nota ainda não existe e passa a salvar sozinha ao digitar', async () => {
    await render(<NoteScreen />);
    expect(screen.getByTestId('save-status').props.children).toBe('Escreva algo para criar a nota');
    await fireEvent.changeText(screen.getByTestId('note-input'), 'Comprar pão');
    expect(useNotesStore.getState().notes).toHaveLength(1);
    expect(String(screen.getByTestId('save-status').props.children)).toContain('Salvo automaticamente');
  });

  it('o botão Salvar mantém a nota e volta ao mural', async () => {
    await render(<NoteScreen />);
    await fireEvent.changeText(screen.getByTestId('note-input'), 'Comprar pão');
    const headerRight = latest('headerRight')!;
    await render(<>{headerRight()}</>);
    await fireEvent.press(screen.getByTestId('save-note'));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
    expect(useNotesStore.getState().notes.map((n) => n.text)).toEqual(['Comprar pão']);
  });

  it('Salvar com a nota vazia não cria nada e também volta ao mural', async () => {
    await render(<NoteScreen />);
    await render(<>{latest('headerRight')!()}</>);
    await fireEvent.press(screen.getByTestId('save-note'));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
    expect(useNotesStore.getState().notes).toHaveLength(0);
  });

  it('Salvar descarta a nota existente se o texto foi apagado', async () => {
    const id = useNotesStore.getState().addNote({ text: 'rascunho', color: 'pink' });
    mockParamId = id;
    await render(<NoteScreen />);
    await fireEvent.changeText(screen.getByTestId('note-input'), '   ');
    await render(<>{latest('headerRight')!()}</>);
    await fireEvent.press(screen.getByTestId('save-note'));
    expect(useNotesStore.getState().notes).toHaveLength(0);
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });

  it('aberta direto (sem mural na pilha) oferece um botão próprio para voltar', async () => {
    mockCanGoBack = false;
    await render(<NoteScreen />);
    const headerLeft = latest('headerLeft')!;
    expect(headerLeft).toBeDefined();
    await render(<>{headerLeft()}</>);
    await fireEvent.press(screen.getByTestId('back-to-board'));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });

  it('com mural na pilha usa o botão de voltar padrão do navegador', async () => {
    await render(<NoteScreen />);
    expect(latest('headerLeft')).toBeUndefined();
  });

  it('nota inexistente não deixa a pessoa presa: há um botão para voltar', async () => {
    mockParamId = 'apagada';
    await render(<NoteScreen />);
    expect(screen.getByText('Esta nota não existe mais.')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('back-to-board-missing'));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });
});
