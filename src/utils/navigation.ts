import { router } from 'expo-router';

/**
 * Volta ao mural em qualquer situação: com a nota aberta por cima dele, com mais de uma tela
 * empilhada (toques repetidos) ou aberta direto (link, recarga da página), quando não há mural
 * na pilha para onde voltar.
 */
export function goToBoard() {
  router.dismissTo('/');
}

/** Abre o editor de uma nota existente ou, com o id "new", de uma nota nova. */
export function openNote(id: string) {
  router.push({ pathname: '/note/[id]', params: { id } });
}
