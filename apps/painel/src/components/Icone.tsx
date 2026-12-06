import { ICONES, type NomeDoIcone } from './icones';

/** Ícone decorativo (sempre `aria-hidden`): o texto ao lado é quem informa. */
export function Icone({ nome, tamanho = 18 }: { nome: NomeDoIcone; tamanho?: number }) {
  return (
    <svg
      className="icone"
      viewBox="0 0 24 24"
      width={tamanho}
      height={tamanho}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: ICONES[nome] }}
    />
  );
}
