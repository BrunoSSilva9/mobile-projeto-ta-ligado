import { Icone } from './Icone';

/**
 * Aviso de ambiente simulado (S-64). Aparece **uma única vez**, no topo de todas as telas (login
 * inclusive), e não pode ser fechado. É o único lugar com este aviso.
 */
export function AvisoDeSimulacao() {
  return (
    <div className="aviso-simulacao" role="note" aria-label="Aviso">
      <Icone nome="info" tamanho={20} />
      <p>
        <strong>Ambiente simulado</strong> para o trabalho acadêmico do Tá Ligado? (UNIFESSPA). Não
        é um sistema da Equatorial Pará e os dados são fictícios.
      </p>
    </div>
  );
}
