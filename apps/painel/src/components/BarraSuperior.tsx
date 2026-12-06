import { useTempoReal } from '../providers/tempo-real-contexto';
import { encerrarSessao } from '../services/api';
import { useSessao } from '../store/sessao';
import { Icone } from './Icone';
import { MarcaConjunta } from './MarcaConjunta';

const ROTULOS = {
  conectando: 'Conectando…',
  conectado: 'Conectado',
  reconectando: 'Reconectando…',
} as const;

/** Barra superior: marca conjunta, conexão em tempo real, som, operador logado e "Sair". */
export function BarraSuperior() {
  const usuario = useSessao((s) => s.usuario);
  const { estado, somAtivo, alternarSom } = useTempoReal();

  return (
    <header className="topbar">
      <div className="topbar__marca">
        <MarcaConjunta />
        <span className="topbar__subtitulo">Central de operações</span>
      </div>
      <div className="topbar__acoes">
        <span
          className={`pill ${estado === 'reconectando' ? 'pill--down' : ''}`}
          role="status"
          aria-label={`Conexão em tempo real: ${ROTULOS[estado]}`}
        >
          <Icone nome={estado === 'conectado' ? 'sinal' : 'alerta'} tamanho={16} />
          {ROTULOS[estado]}
        </span>
        <button
          type="button"
          className="botao botao--secundario"
          aria-pressed={somAtivo}
          onClick={alternarSom}
        >
          {somAtivo ? 'Som ativado' : 'Ativar som'}
        </button>
        <span className="muted">{usuario?.nome}</span>
        <button type="button" className="botao botao--secundario" onClick={encerrarSessao}>
          Sair
        </button>
      </div>
    </header>
  );
}
