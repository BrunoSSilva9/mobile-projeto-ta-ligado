import { statusEmAberto, type DenunciaDoPainel } from './tipos';

/** Centro de Marabá-PA. */
export const CENTRO_DE_MARABA: [number, number] = [-5.3686, -49.1178];

export type ClasseDoPino = 'sem-energia' | 'oscilando' | 'encerrada';

/**
 * Classe do marcador (a cor e o ícone vêm do CSS, nos tokens): em aberto, círculo vermelho com raio
 * cortado (sem energia) ou laranja com pulso (oscilação); encerrada, quadrado cinza com visto.
 * A forma muda junto com a cor: a cor nunca aparece sozinha.
 */
export function classeDoPino(d: Pick<DenunciaDoPainel, 'tipo' | 'status'>): ClasseDoPino {
  if (!statusEmAberto(d.status)) return 'encerrada';
  return d.tipo === 'SEM_ENERGIA' ? 'sem-energia' : 'oscilando';
}

type ComCoordenadas = DenunciaDoPainel & { latitude: number; longitude: number };

export const temCoordenadas = (d: DenunciaDoPainel): d is ComCoordenadas =>
  d.latitude !== null && d.longitude !== null;
