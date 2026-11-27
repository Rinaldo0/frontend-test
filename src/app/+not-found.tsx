import { Redirect } from 'expo-router';

/** Qualquer endereço desconhecido (link antigo, página servida em outro caminho) volta ao mural. */
export default function NotFound() {
  return <Redirect href="/" />;
}
