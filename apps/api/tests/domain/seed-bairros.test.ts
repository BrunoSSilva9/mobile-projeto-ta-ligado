import { describe, expect, it } from 'vitest';

import { bairros } from '../../prisma/seed-data/bairros';
import { bairroDoLocal, normalizarNomeDeBairro } from '../../src/domain';

const chave = (b: { nome: string; folha: string | null }) => `${b.nome}|${b.folha ?? ''}`;

describe('lista de bairros do seed (RN-021, S-65)', () => {
  it('tem os 102 bairros urbanos de Marabá', () => {
    expect(bairros).toHaveLength(102);
  });

  it('não repete bairro nem folha', () => {
    const repetidos = bairros.map(chave).filter((c, i, todos) => todos.indexOf(c) !== i);
    expect(repetidos).toEqual([]);
  });

  it('as folhas são só da Nova Marabá e têm dois dígitos (ordem alfabética correta)', () => {
    const comFolha = bairros.filter((b) => b.folha !== null);
    expect(comFolha.length).toBe(31); // Folha 01, 05 a 23 e 25 a 35
    for (const b of comFolha) {
      expect(b.nome).toBe('Nova Marabá');
      expect(b.folha).toMatch(/^Folha \d{2}$/);
    }
  });

  it('todas as coordenadas ficam na região de Marabá, com 5 casas', () => {
    for (const b of bairros) {
      expect(b.latitude, b.nome).toBeGreaterThan(-5.45);
      expect(b.latitude, b.nome).toBeLessThan(-5.15);
      expect(b.longitude, b.nome).toBeGreaterThan(-49.25);
      expect(b.longitude, b.nome).toBeLessThan(-48.95);
      expect(Math.abs(b.latitude * 1e5 - Math.round(b.latitude * 1e5)), b.nome).toBeLessThan(1e-6);
    }
  });

  it('nenhum nome se confunde com outro na comparação por nome (S-62)', () => {
    const porNome = new Map<string, string[]>();
    for (const b of bairros) {
      for (const texto of [b.nome, ...(b.folha ? [b.folha] : [])]) {
        const k = normalizarNomeDeBairro(texto);
        porNome.set(k, [...(porNome.get(k) ?? []), chave(b)]);
      }
    }
    // Só "Nova Marabá" vale para várias folhas, de propósito.
    const confusos = [...porNome].filter(([k, v]) => v.length > 1 && k !== 'nova maraba');
    expect(confusos).toEqual([]);
  });

  it('o bairro vem pelo nome mesmo quando outro centro está mais perto: Morada Nova', () => {
    const lista = bairros.map((b) => ({ ...b }));
    const ruaDaMoradaNova = { latitude: -5.2125, longitude: -49.0447 };
    const achado = bairroDoLocal(ruaDaMoradaNova, lista, 'Morada Nova');
    expect(achado?.bairro.nome).toBe('Morada Nova');
    expect(achado?.origem).toBe('endereco');
  });

  it('as folhas são achadas pelo nome do endereço ("Folha 28", "Fl. 8")', () => {
    const lista = bairros.map((b) => ({ ...b }));
    const ponto = { latitude: -5.345, longitude: -49.09 };
    expect(bairroDoLocal(ponto, lista, 'Folha 28')?.bairro.folha).toBe('Folha 28');
    expect(bairroDoLocal(ponto, lista, 'Fl. 8')?.bairro.folha).toBe('Folha 08');
  });
});
