import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Contraste WCAG 2.2 AA dos pares de cor do `tokens.css`: 4,5:1 para texto e 3:1 para ícone e borda. */
const tokens = Object.fromEntries(
  [
    ...readFileSync(join(__dirname, '..', 'src', 'styles', 'tokens.css'), 'utf-8').matchAll(
      /(--[\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g,
    ),
  ].map((m) => [m[1]!, m[2]!]),
);

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(tokens[a]!), luminancia(tokens[b]!)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

const TEXTO: Array<[string, string]> = [
  ['--color-text-primary', '--color-surface'],
  ['--color-text-primary', '--color-bg-page'],
  ['--color-text-secondary', '--color-surface'],
  ['--color-text-secondary', '--color-bg-page'],
  ['--color-on-action', '--color-action'],
  ['--color-on-action', '--color-action-pressed'],
  ['--color-on-action', '--color-danger'],
  ['--color-action', '--color-surface'],
  ['--color-action', '--color-action-soft'],
  ['--color-action-pressed', '--color-action-soft'],
  ['--color-action-pressed', '--color-action-tab'],
  ['--color-text-secondary', '--color-action-tab'],
  ['--color-disabled-text', '--color-disabled-bg'],
  ['--color-text-primary', '--color-disabled-bg'],
  ['--color-danger', '--color-surface'],
  ['--color-brand-navy', '--color-surface'],
  ['--color-lime', '--color-brand-navy'],
  ['--situacao-sem-energia-texto', '--situacao-sem-energia-fundo'],
  ['--situacao-oscilando-texto', '--situacao-oscilando-fundo'],
  ['--situacao-normal-texto', '--situacao-normal-fundo'],
  ['--andamento-recebida-texto', '--andamento-recebida-fundo'],
  ['--andamento-em-atendimento-texto', '--andamento-em-atendimento-fundo'],
  ['--andamento-resolvida-texto', '--andamento-resolvida-fundo'],
  ['--andamento-improcedente-texto', '--andamento-improcedente-fundo'],
  ['--andamento-cancelada-texto', '--andamento-cancelada-fundo'],
];

const GRAFICO: Array<[string, string]> = [
  ['--situacao-sem-energia-icone', '--situacao-sem-energia-marcador'],
  ['--situacao-oscilando-icone', '--situacao-oscilando-marcador'],
  ['--situacao-normal-icone', '--situacao-normal-marcador'],
  ['--situacao-encerrada-icone', '--situacao-encerrada-marcador'],
  ['--color-border-field', '--color-surface'],
  ['--color-action', '--color-surface'],
];

describe('contraste dos tokens do painel (WCAG 2.2 AA)', () => {
  it('lê os tokens', () => {
    expect(Object.keys(tokens).length).toBeGreaterThan(40);
  });

  it.each(TEXTO)('texto %s sobre %s: pelo menos 4,5:1', (frente, fundo) => {
    expect(contraste(frente, fundo)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(GRAFICO)('ícone ou borda %s sobre %s: pelo menos 3:1', (frente, fundo) => {
    expect(contraste(frente, fundo)).toBeGreaterThanOrEqual(3);
  });
});
