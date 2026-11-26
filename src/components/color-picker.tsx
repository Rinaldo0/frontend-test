import { Pressable, StyleSheet, View } from 'react-native';

import { NOTE_COLOR_LABELS, NOTE_COLORS } from '@/theme/colors';
import { useAppTheme } from '@/theme/use-app-theme';
import type { NoteColor } from '@/types';

type Props = { value: NoteColor; onChange: (color: NoteColor) => void };

export function ColorPicker({ value, onChange }: Props) {
  const theme = useAppTheme();
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Cor da nota">
      {NOTE_COLORS.map((color) => {
        const selected = color === value;
        return (
          <Pressable
            key={color}
            testID={`color-${color}`}
            accessibilityRole="radio"
            accessibilityLabel={NOTE_COLOR_LABELS[color]}
            accessibilityState={{ selected }}
            hitSlop={6}
            onPress={() => onChange(color)}
            style={[
              styles.swatch,
              { backgroundColor: theme.note[color], borderColor: selected ? theme.text : theme.border },
              selected && styles.selected,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 1 },
  selected: { borderWidth: 3 },
});
