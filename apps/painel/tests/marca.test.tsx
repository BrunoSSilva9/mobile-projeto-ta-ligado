import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { MarcaConjunta } from '../src/components/MarcaConjunta';
import { MARCA } from '../src/marca';
import { limparTudo, renderizar, SESSAO_DE_OPERADOR, simularApi } from './ajudas';
import { useSessao } from '../src/store/sessao';

beforeEach(limparTudo);
afterEach(limparTudo);

describe('marca conjunta e aviso de simulação (S-64)', () => {
  it('mostra o Tá Ligado? e a Equatorial Pará juntos, com texto alternativo', () => {
    render(<MarcaConjunta />);

    expect(screen.getByRole('group', { name: 'Tá Ligado? e Equatorial Pará' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Tá Ligado?' })).toBeInTheDocument();
    const logo = screen.getByAltText(MARCA.logo.alt);
    expect(logo).toHaveAttribute('src', '/marca/equatorial-energia.png');
    // O tamanho do arquivo é informado para a proporção nunca ser alterada (guia de marca).
    expect(logo).toHaveAttribute('width', String(MARCA.logo.largura));
    expect(logo).toHaveAttribute('height', String(MARCA.logo.altura));
  });

  it('sem o arquivo da logo, mostra o nome da Equatorial em texto', () => {
    render(<MarcaConjunta />);

    fireEvent.error(screen.getByAltText(MARCA.logo.alt));

    expect(screen.getByText('Equatorial Pará (EQTL – PA)')).toBeInTheDocument();
    expect(screen.queryByAltText(MARCA.logo.alt)).toBeNull();
  });

  it('o aviso de ambiente simulado aparece uma única vez no login, sem botão para fechar', async () => {
    simularApi();
    renderizar('/login');

    await screen.findByRole('heading', { name: 'Entre no painel' });
    expect(screen.getAllByText(/Ambiente simulado/)).toHaveLength(1);
    const nota = screen.getByRole('note', { name: 'Aviso' });
    expect(nota).toHaveTextContent('Não é um sistema da Equatorial Pará e os dados são fictícios.');
    expect(nota.querySelector('button')).toBeNull();
  });

  it('e uma única vez também depois de entrar, no painel e no detalhe', async () => {
    useSessao.getState().entrar(SESSAO_DE_OPERADOR);
    simularApi();
    renderizar('/');

    await screen.findByRole('heading', { name: 'Denúncias' });
    expect(screen.getAllByText(/Ambiente simulado/)).toHaveLength(1);
    expect(screen.getByRole('group', { name: 'Tá Ligado? e Equatorial Pará' })).toBeInTheDocument();
    expect(screen.getByText('Central de operações')).toBeInTheDocument();
  });
});
