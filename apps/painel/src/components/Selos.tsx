import {
  rotuloDoStatus,
  rotuloDoTipo,
  type StatusDaDenuncia,
  type TipoDeDenuncia,
} from '../features/denuncias/tipos';
import { Icone } from './Icone';
import type { NomeDoIcone } from './icones';

const ICONE_DO_STATUS: Record<StatusDaDenuncia, NomeDoIcone> = {
  RECEBIDA: 'relogio',
  EM_ATENDIMENTO: 'ferramenta',
  RESOLVIDA: 'visto',
  IMPROCEDENTE: 'x',
  CANCELADA: 'proibido',
};

const ICONE_DO_TIPO: Record<TipoDeDenuncia, NomeDoIcone> = {
  SEM_ENERGIA: 'sem-energia',
  OSCILACAO: 'oscilando',
};

/** Selo do andamento da denúncia: ícone, texto e cor (nunca só a cor). */
export function SeloDeStatus({ status }: { status: StatusDaDenuncia }) {
  return (
    <span className={`selo selo--${status.toLowerCase()}`}>
      <Icone nome={ICONE_DO_STATUS[status] ?? 'relogio'} tamanho={16} />
      <span>{rotuloDoStatus(status)}</span>
    </span>
  );
}

/** Selo do tipo (situação da energia): vermelho com raio cortado, ou laranja com pulso. */
export function SeloDeTipo({ tipo }: { tipo: TipoDeDenuncia }) {
  return (
    <span className={`selo selo--tipo-${tipo === 'SEM_ENERGIA' ? 'sem-energia' : 'oscilando'}`}>
      <Icone nome={ICONE_DO_TIPO[tipo] ?? 'oscilando'} tamanho={16} />
      <span>{rotuloDoTipo(tipo)}</span>
    </span>
  );
}

export function SeloDePrioridade() {
  return (
    <span className="selo selo--prioridade">
      <Icone nome="prioridade" tamanho={16} />
      <span>Prioritária</span>
    </span>
  );
}

export function SeloNova() {
  return (
    <span className="selo selo--nova">
      <Icone nome="novo" tamanho={16} />
      <span>Nova</span>
    </span>
  );
}
