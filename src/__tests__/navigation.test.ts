import { goToBoard, openNote } from '@/utils/navigation';

const mockPush = jest.fn();
const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    dismissTo: (...args: unknown[]) => mockDismissTo(...args),
  },
}));

afterEach(() => {
  mockPush.mockClear();
  mockDismissTo.mockClear();
});

describe('utils/navigation', () => {
  it('goToBoard volta ao mural pela raiz, tenha ele ficado na pilha ou não', () => {
    goToBoard();
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });

  it('openNote abre o editor com o id da nota', () => {
    openNote('abc');
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/note/[id]', params: { id: 'abc' } });
  });

  it('openNote("new") abre o editor de uma nota nova', () => {
    openNote('new');
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/note/[id]', params: { id: 'new' } });
  });
});
