import { describe, expect, it } from 'vitest';

import { bairroDoLocal, normalizarNomeDeBairro } from '../../src/domain';

// Coordenadas aproximadas de demonstração.
const folha28 = { nome: 'Nova Marabá', folha: 'Folha 28', latitude: -5.34, longitude: -49.082 };
const folha08 = { nome: 'Nova Marabá', folha: 'Folha 8', latitude: -5.33, longitude: -49.095 };
const moradaNova = { nome: 'Morada Nova', folha: null, latitude: -5.329, longitude: -49.1 };
const cidadeNova = { nome: 'Cidade Nova', folha: null, latitude: -5.359, longitude: -49.105 };
const saoFelix = { nome: 'São Félix', folha: null, latitude: -5.379, longitude: -49.144 };
const bairroDaPaz = { nome: 'Bairro da Paz', folha: null, latitude: -5.3896, longitude: -49.1193 };
const bairros = [folha28, folha08, moradaNova, cidadeNova, saoFelix, bairroDaPaz];

// Um ponto da Morada Nova que fica mais perto do centro da Folha 8 do que do centro da Morada Nova:
// é o caso relatado (a rua do usuário caía no bairro vizinho).
const ruaDaMoradaNova = { latitude: -5.3305, longitude: -49.0965 };

describe('normalizarNomeDeBairro', () => {
  it.each([
    ['São Félix', 'sao felix'],
    ['  MORADA   NOVA ', 'morada nova'],
    ['Folha 08', 'folha 8'],
    ['Fl. 28', 'folha 28'],
    ['Bairro da Paz', 'da paz'],
    ['Residencial Jardim Imperial', 'jardim imperial'],
    ['Vila Folha 25', 'folha 25'],
    ['Parque Laranjeiras', 'laranjeiras'],
    ['Jardim União', 'jardim uniao'],
    ['Bairro', 'bairro'],
  ])('%j → %j', (entrada, esperado) => {
    expect(normalizarNomeDeBairro(entrada)).toBe(esperado);
  });
});

describe('bairroDoLocal (RN-025, S-62)', () => {
  it('sem o nome do endereço, usa o centro mais próximo (como antes)', () => {
    expect(bairroDoLocal(ruaDaMoradaNova, bairros)).toEqual({
      bairro: folha08,
      origem: 'distancia',
    });
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, null)?.origem).toBe('distancia');
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, '   ')?.origem).toBe('distancia');
  });

  it('com o nome do endereço, usa o bairro com esse nome, mesmo que outro centro esteja mais perto', () => {
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'Morada Nova')).toEqual({
      bairro: moradaNova,
      origem: 'endereco',
    });
  });

  it('ignora acentos, maiúsculas e prefixos como "Bairro" ou "Residencial"', () => {
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'MORADA NOVA')?.bairro).toBe(moradaNova);
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'Sao Felix')?.bairro).toBe(saoFelix);
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'Paz')?.bairro).not.toBe(bairroDaPaz);
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'Bairro da Paz')?.bairro).toBe(bairroDaPaz);
  });

  it('acha a folha pelo nome dela ("Folha 08" ou "Folha 8")', () => {
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'Folha 28')?.bairro).toBe(folha28);
    expect(bairroDoLocal(folha28, bairros, 'Folha 08')).toEqual({
      bairro: folha08,
      origem: 'endereco',
    });
  });

  it('um nome que vale para várias folhas ("Nova Marabá") fica com a folha mais próxima', () => {
    expect(bairroDoLocal({ latitude: -5.341, longitude: -49.083 }, bairros, 'Nova Marabá')).toEqual(
      {
        bairro: folha28,
        origem: 'endereco',
      },
    );
    expect(
      bairroDoLocal({ latitude: -5.33, longitude: -49.094 }, bairros, 'Nova Marabá')?.bairro,
    ).toBe(folha08);
  });

  it('nome que não está na lista: volta para o centro mais próximo', () => {
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'Bairro Inventado')).toEqual({
      bairro: folha08,
      origem: 'distancia',
    });
  });

  it('o nome não vale fora do raio: um bairro homônimo em outra cidade não é aceito', () => {
    const belem = { latitude: -1.4558, longitude: -48.4902 }; // Belém também tem "Cidade Nova"
    expect(bairroDoLocal(belem, bairros, 'Cidade Nova')).toBeNull();
  });

  it('respeita o raio configurável e a lista vazia', () => {
    expect(bairroDoLocal(ruaDaMoradaNova, bairros, 'São Félix', 1)).toEqual({
      bairro: folha08,
      origem: 'distancia',
    });
    expect(bairroDoLocal(ruaDaMoradaNova, [], 'Morada Nova')).toBeNull();
  });
});
