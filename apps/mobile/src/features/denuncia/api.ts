import { File } from 'expo-file-system';

import { http } from '@/services/api';
import { ErroDeApi } from '@/services/http';
import type { FotoDoFormulario } from './fotos';
import { necessidadeAoEnviar, type DadosDaDenuncia } from './schemas';

export type Bairro = {
  id: number;
  nome: string;
  folha: string | null;
  latitude: number;
  longitude: number;
};

export type BairroProximo = Bairro & {
  distanciaKm: number;
  /** `endereco`: pelo nome do bairro no endereço do celular; `distancia`: centro mais próximo (S-62). */
  origem?: 'endereco' | 'distancia';
};

export type Coordenadas = { latitude: number; longitude: number };

export type DenunciaCriada = {
  id: string;
  protocolo: string;
  status: string;
  tipo: string;
  bairro: { id: number; nome: string };
  criadoEm: string;
};

/** "Nova Marabá (Folha 28)" ou só "Cidade Nova". */
export const nomeDoBairro = (bairro: Pick<Bairro, 'nome' | 'folha'>): string =>
  bairro.folha ? `${bairro.nome} (${bairro.folha})` : bairro.nome;

/** Lista fixa de bairros e folhas de Marabá (RN-021). */
export async function listarBairros(): Promise<Bairro[]> {
  const resposta = await http.get<{ bairros: Bairro[] }>('/bairros');
  return resposta.bairros;
}

/**
 * Bairro do GPS (RN-025): pelo nome do bairro no endereço do celular, quando veio, ou pelo centro
 * mais próximo (S-62). `null` quando o usuário está longe demais (404).
 */
export async function bairroMaisProximo(
  coordenadas: Coordenadas,
  nomeDoEndereco?: string | null,
): Promise<BairroProximo | null> {
  try {
    return await http.get<BairroProximo>('/bairros/proximo', {
      lat: coordenadas.latitude,
      lng: coordenadas.longitude,
      ...(nomeDoEndereco ? { bairro: nomeDoEndereco } : {}),
    });
  } catch (erro) {
    if (erro instanceof ErroDeApi && erro.status === 404) return null;
    throw erro;
  }
}

/**
 * Necessidade especial no corpo (RN-015, S-46): o "Sim" só vai **com** o consentimento; sem ele,
 * nada é enviado. O "Não" vai sozinho (não é dado de saúde). Sem resposta, nada vai.
 */
function corpoDaNecessidade(dados: DadosDaDenuncia) {
  const situacao = necessidadeAoEnviar(dados);
  if (situacao === 'sim') return { necessidadeEspecial: true, consentimentoNecessidade: true };
  if (situacao === 'nao') return { necessidadeEspecial: false };
  return {};
}

/** Monta o corpo do `POST /denuncias`: campos vazios e coordenadas ausentes não são enviados. */
export function montarCorpoDaDenuncia(dados: DadosDaDenuncia, coordenadas: Coordenadas | null) {
  return {
    tipo: dados.tipo,
    bairroId: dados.bairroId,
    logradouro: dados.logradouro.trim(),
    ...(dados.cep.trim() !== '' ? { cep: dados.cep.trim() } : {}),
    ...(dados.pontoReferencia.trim() !== ''
      ? { pontoReferencia: dados.pontoReferencia.trim() }
      : {}),
    ...(dados.descricao.trim() !== '' ? { descricao: dados.descricao.trim() } : {}),
    ...(dados.faixaPessoas ? { faixaPessoas: dados.faixaPessoas } : {}),
    ...corpoDaNecessidade(dados),
    // Com o GPS negado o envio continua, só que sem coordenadas (RN-012).
    ...(coordenadas ? { latitude: coordenadas.latitude, longitude: coordenadas.longitude } : {}),
  };
}

/**
 * Corpo `multipart` do envio com fotos (decisão S-58): os mesmos campos do JSON, como texto, e as
 * fotos no campo `fotos`. As fotos já são JPEG reduzido (S-49).
 */
export function montarFormularioDaDenuncia(
  dados: DadosDaDenuncia,
  coordenadas: Coordenadas | null,
  fotos: readonly FotoDoFormulario[],
): FormData {
  const formulario = new FormData();
  for (const [campo, valor] of Object.entries(montarCorpoDaDenuncia(dados, coordenadas))) {
    formulario.append(campo, String(valor));
  }
  for (const foto of fotos) {
    // O `fetch` do Expo SDK 58 (`expo/fetch`, o `fetch` global) NÃO aceita o arquivo antigo do
    // React Native `{ uri, name, type }` (lança "Unsupported FormDataPart implementation"). O
    // `File` do `expo-file-system` é aceito: ele lê os bytes e o tipo (image/jpeg, pela extensão).
    formulario.append('fotos', new File(foto.uri));
  }
  return formulario;
}

/**
 * RF-007, RF-012: registra a denúncia e devolve o protocolo. Sem fotos, vai em JSON como sempre;
 * com fotos, em `multipart` (S-58).
 */
export async function criarDenuncia(
  dados: DadosDaDenuncia,
  coordenadas: Coordenadas | null,
  fotos: readonly FotoDoFormulario[] = [],
): Promise<DenunciaCriada> {
  if (fotos.length > 0) {
    return http.post<DenunciaCriada>(
      '/denuncias',
      montarFormularioDaDenuncia(dados, coordenadas, fotos),
    );
  }
  return http.post<DenunciaCriada>('/denuncias', montarCorpoDaDenuncia(dados, coordenadas));
}
