/**
 * Ícones do painel, como SVG embutido (sem biblioteca nova). São desenhos simples de traço, feitos
 * para este projeto, na mesma ideia dos ícones do app (raio cortado, pulso, visto…).
 * Todo ícone vem com texto ao lado (ou é `aria-hidden` quando o texto já diz o mesmo).
 * Cada valor é o miolo de um `<svg viewBox="0 0 24 24">` com traço `currentColor`.
 */
export type NomeDoIcone =
  | 'sem-energia'
  | 'oscilando'
  | 'normal'
  | 'visto'
  | 'relogio'
  | 'ferramenta'
  | 'x'
  | 'proibido'
  | 'alerta'
  | 'prioridade'
  | 'novo'
  | 'sinal'
  | 'info';

const RAIO = 'M13 2 4 14h6l-1 8 9-12h-6z';

export const ICONES: Record<NomeDoIcone, string> = {
  'sem-energia': `<path d="${RAIO}"/><path d="M3 3l18 18"/>`,
  oscilando: '<path d="M2 12h4l3-7 5 14 3-7h5"/>',
  normal: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6.5"/>',
  visto: '<path d="M5 12.5l5 5 9-10.5"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  ferramenta:
    '<path d="M21 6.5a5 5 0 0 1-6.6 6.6L7 20.5a2 2 0 0 1-3-3l7.4-7.4A5 5 0 0 1 18 3.5l-3 3 .5 2 2 .5z"/>',
  x: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  proibido: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  alerta: '<path d="M12 3l10 17H2z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
  prioridade: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4 2.5 4H5"/>',
  novo: '<path d="M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z"/>',
  sinal:
    '<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
};

/** O mesmo ícone como texto SVG (para o marcador do mapa, que o Leaflet monta como HTML). */
export function svgDoIcone(nome: NomeDoIcone, tamanho = 18): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${tamanho}" height="${tamanho}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONES[nome]}</svg>`;
}
