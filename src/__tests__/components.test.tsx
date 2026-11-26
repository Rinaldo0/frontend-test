import { fireEvent, render, screen } from '@testing-library/react-native';

import { ColorPicker } from '@/components/color-picker';
import { EmptyState } from '@/components/empty-state';
import { NoteCard } from '@/components/note-card';
import { SearchBar } from '@/components/search-bar';

describe('componentes', () => {
  it('NoteCard mostra texto e indicação de fixada', async () => {
    await render(
      <NoteCard
        note={{ id: 'n1', text: 'Ligar pro dentista', color: 'pink', pinned: true, order: 0, createdAt: 0, updatedAt: 0 }}
      />,
    );
    expect(screen.getByText('Ligar pro dentista')).toBeTruthy();
    expect(screen.getByLabelText('Nota fixada: Ligar pro dentista')).toBeTruthy();
  });

  it('ColorPicker marca a cor atual e avisa a escolhida', async () => {
    const onChange = jest.fn();
    await render(<ColorPicker value="yellow" onChange={onChange} />);
    expect(screen.getByLabelText('Amarelo').props.accessibilityState.selected).toBe(true);
    await fireEvent.press(screen.getByLabelText('Azul'));
    expect(onChange).toHaveBeenCalledWith('blue');
  });

  it('SearchBar digita e limpa', async () => {
    const onChange = jest.fn();
    const { rerender } = await render(<SearchBar value="" onChange={onChange} />);
    await fireEvent.changeText(screen.getByTestId('search-input'), 'café');
    expect(onChange).toHaveBeenCalledWith('café');
    expect(screen.queryByLabelText('Limpar busca')).toBeNull();
    await rerender(<SearchBar value="café" onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Limpar busca'));
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('EmptyState muda a mensagem durante a busca', async () => {
    const { rerender } = await render(<EmptyState searching={false} />);
    expect(screen.getByText('Seu mural está vazio')).toBeTruthy();
    await rerender(<EmptyState searching />);
    expect(screen.getByText('Nenhuma nota encontrada')).toBeTruthy();
  });
});
