import { useColorScheme } from 'react-native';

import { getTheme } from './colors';

/** Tema do app: segue o modo claro/escuro do sistema. */
export function useAppTheme() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return getTheme(scheme);
}
