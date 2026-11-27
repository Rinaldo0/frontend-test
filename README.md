# Post-it Notas

App de notas simples no estilo post-it para **iOS** e **Android** (também roda no navegador), feito com **Expo / React Native** e TypeScript.

## Recursos

- Criar, editar e excluir notas — botão **Salvar** (que volta ao mural) e salvamento automático a cada alteração; nota vazia é descartada
- 6 cores de post-it (amarelo, rosa, azul, verde, laranja, roxo)
- Fixar notas no topo (seção "Fixadas")
- Busca por texto, sem diferenciar maiúsculas nem acentos ("cafe" encontra "Café")
- Arrastar e soltar para reorganizar o mural (pressione e segure uma nota)
- Tema claro/escuro seguindo o sistema
- Tudo salvo no aparelho (offline, sem conta)

## Como rodar

Requisitos: Node.js 20+.

```sh
npm install
npx expo start
```

- **No celular:** instale o app **Expo Go** (App Store / Play Store) e leia o QR code que aparece no terminal. Funciona para iOS sem precisar de Mac.
- **Emuladores:** pressione `a` (Android Emulator) ou `i` (iOS Simulator, só no macOS) no terminal.
- **Navegador:** pressione `w`.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm start` | Inicia o servidor de desenvolvimento do Expo |
| `npm test` | Testes (Jest + Testing Library) |
| `npm run typecheck` | Checagem de tipos (TypeScript) |
| `npm run lint` | Lint (ESLint) |

## Gerar o app para as lojas

Os builds são feitos na nuvem com o **EAS Build** (não precisa de Xcode nem Android Studio):

```sh
npx eas-cli@latest login
npx eas-cli@latest build -p android   # .aab para a Play Store
npx eas-cli@latest build -p ios       # requer conta Apple Developer
```

Os identificadores do app estão em `app.json` (`com.rinaldo.postitnotas`); troque-os antes de publicar, se quiser.

## Estrutura

```
src/
  app/                 # telas (Expo Router)
    _layout.tsx        # navegação + tema
    index.tsx          # mural de notas
    note/[id].tsx      # editor ("new" cria uma nota)
  components/          # NoteCard, ColorPicker, SearchBar, EmptyState
  store/notes.ts       # estado (Zustand) persistido no AsyncStorage
  theme/               # cores e tema claro/escuro
  utils/notes.ts       # busca, ordenação e helpers
  __tests__/           # testes
```
