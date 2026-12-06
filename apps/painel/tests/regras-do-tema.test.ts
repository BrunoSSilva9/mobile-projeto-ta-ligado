import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * O painel segue o design system v2 (S-63): toda cor, fonte e raio vêm dos tokens. Estes testes
 * falham se alguém colocar cor solta ou outra fonte fora de `src/styles/tokens.css`.
 */
const RAIZ = join(__dirname, '..', 'src');
const TOKENS = join('styles', 'tokens.css');

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

const fontes = arquivos(RAIZ).filter(
  (f) => /\.(css|ts|tsx)$/.test(f) && relative(RAIZ, f) !== TOKENS,
);

describe('regras do tema do painel (S-63)', () => {
  it('há arquivos para conferir', () => {
    expect(fontes.length).toBeGreaterThan(20);
  });

  it.each([
    ['cor #RRGGBB', /#[0-9a-fA-F]{3,8}\b/],
    ['rgb( / rgba( / hsl(', /\b(rgba?|hsla?)\(/],
    ['família de fonte solta', /font-family\s*:\s*(?!var\()[^\s]/],
    ['texto todo em maiúsculas', /text-transform\s*:\s*uppercase|toUpperCase\(\)/],
    ['letter-spacing', /letter-spacing/],
  ])('nenhum arquivo fora do tokens.css tem %s', (_nome, padrao) => {
    const achados = fontes
      .filter((f) => padrao.test(readFileSync(f, 'utf-8').replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')))
      .map((f) => relative(RAIZ, f));
    expect(achados).toEqual([]);
  });

  it('o painel não usa mais os tokens do tema verde antigo', () => {
    const antigos =
      /--color-(brand-900|brand-700|primary|mint|bg-card|bg-soft|bg-muted|surface-tint|no-power|flicker|restored|white)\b/;
    const achados = [...fontes, join(RAIZ, TOKENS)]
      .filter((f) => antigos.test(readFileSync(f, 'utf-8')))
      .map((f) => relative(RAIZ, f));
    expect(achados).toEqual([]);
  });

  it('o texto nunca fica abaixo de 14 px', () => {
    const css = readFileSync(join(RAIZ, 'styles', 'global.css'), 'utf-8');
    const tamanhos = [...css.matchAll(/font-size:\s*(\d+)px/g)].map((m) => Number(m[1]));
    expect(tamanhos.filter((t) => t < 14)).toEqual([]);
  });
});
