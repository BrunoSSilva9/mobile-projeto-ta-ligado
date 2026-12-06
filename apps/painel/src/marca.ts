/**
 * A marca do painel (decisão S-64): o Tá Ligado? ao lado da Equatorial Pará, sempre juntas e nunca a
 * Equatorial sozinha. O painel é um ambiente SIMULADO (ADR-0001): a Equatorial aparece como empresa
 * parceira simulada, sem copiar o site, as cores ou o layout dela.
 *
 * A logo segue o Guia Rápido de Aplicação de Marca do Grupo Equatorial (ago/2024): para uma
 * distribuidora vale o logotipo "Equatorial Energia", usado sem alterações (sem trocar cores, girar,
 * esticar ou cortar) e na versão colorida sobre fundo branco. Textualmente: "Equatorial Pará (EQTL – PA)".
 *
 * Para trocar ou tirar a logo, mexa só aqui (e no arquivo em `public/marca/`). Sem o arquivo, o
 * painel mostra o nome em texto.
 */
export const MARCA = {
  nome: 'Equatorial Pará',
  nomeCompleto: 'Equatorial Pará (EQTL – PA)',
  logo: {
    src: '/marca/equatorial-energia.png',
    alt: 'Equatorial Pará (EQTL – PA), empresa parceira simulada',
    /** Tamanho do arquivo, para o navegador reservar o espaço (a proporção nunca muda). */
    largura: 459,
    altura: 121,
  },
} as const;
