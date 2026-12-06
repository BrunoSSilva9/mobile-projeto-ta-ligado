import * as Location from 'expo-location';

import type { Coordenadas } from './api';

/** Quanto tempo esperar o GPS antes de desistir (em ambientes fechados ele pode não responder). */
export const TEMPO_DO_GPS_MS = 15_000;

export type ResultadoDaLocalizacao =
  | {
      estado: 'ok';
      coordenadas: Coordenadas;
      endereco: string | null;
      /** Nome do bairro que veio no endereço do celular (ex.: "Morada Nova"), se veio (S-62). */
      bairro: string | null;
    }
  | { estado: 'negada'; podePedirDeNovo: boolean }
  | { estado: 'desativada' }
  | { estado: 'indisponivel' };

type EnderecoGeocodificado = Partial<
  Pick<
    Location.LocationGeocodedAddress,
    'street' | 'streetNumber' | 'name' | 'district' | 'city' | 'formattedAddress'
  >
>;

/**
 * Sugere o logradouro a partir do endereço do GPS: "Rua X, 123". O bairro não entra aqui (ele vai
 * para a API, que o confere com a lista fixa). Devolve `null` quando o GPS não trouxe rua utilizável.
 */
export function montarLogradouro(
  endereco: EnderecoGeocodificado | undefined | null,
): string | null {
  if (!endereco) return null;
  const rua = (endereco.street ?? endereco.name ?? '').trim();
  if (rua === '') return null;
  const numero = (endereco.streetNumber ?? '').trim();
  // Alguns geocodificadores repetem o número no `name`; não duplicamos.
  return numero !== '' && !/s\/?n/i.test(numero) && !rua.includes(numero)
    ? `${rua}, ${numero}`
    : rua;
}

const mesmoNome = (a: string, b: string | null | undefined) =>
  !!b && a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }) === 0;

/**
 * Nome do bairro no endereço do GPS (decisão S-62). Usa o `district`; se ele não veio, procura no
 * endereço completo do Android, no formato brasileiro "Rua Seis, 12 - Morada Nova, Marabá - PA".
 * Nunca devolve a cidade nem a sigla do estado. A API confere o nome com a lista fixa de bairros.
 */
export function extrairBairroDoEndereco(
  endereco: EnderecoGeocodificado | undefined | null,
): string | null {
  if (!endereco) return null;
  const valido = (nome: string | null | undefined): nome is string => {
    const limpo = (nome ?? '').trim();
    return (
      limpo !== '' &&
      !/^[A-Z]{2}$/.test(limpo) &&
      !/^\d/.test(limpo) &&
      !mesmoNome(limpo, endereco.city)
    );
  };

  if (valido(endereco.district)) return endereco.district.trim();
  const trecho = / - ([^,]+),/.exec(endereco.formattedAddress ?? '')?.[1];
  return valido(trecho) ? trecho.trim() : null;
}

/** Lê o endereço do ponto; sem rede ou sem resposta, devolve tudo `null` (nunca lança). */
async function geocodificar(
  coordenadas: Coordenadas,
): Promise<{ endereco: string | null; bairro: string | null }> {
  try {
    const achado = (await Location.reverseGeocodeAsync(coordenadas))[0];
    return { endereco: montarLogradouro(achado), bairro: extrairBairroDoEndereco(achado) };
  } catch {
    return { endereco: null, bairro: null };
  }
}

/** Só o nome do bairro de um ponto (usado quando o usuário move o pino no mapa). */
export async function lerBairroDoEndereco(coordenadas: Coordenadas): Promise<string | null> {
  return (await geocodificar(coordenadas)).bairro;
}

function aposTempo<T>(promessa: Promise<T>, ms: number): Promise<T | 'tempo'> {
  let relogio: ReturnType<typeof setTimeout>;
  const limite = new Promise<'tempo'>((resolver) => {
    relogio = setTimeout(() => resolver('tempo'), ms);
  });
  return Promise.race([promessa, limite]).finally(() => clearTimeout(relogio));
}

/**
 * Pede a permissão de localização (só "ao usar o app") e lê a posição (RF-008, LGPD).
 * Nunca lança: cada falha vira um estado que a tela sabe explicar, e o envio da denúncia continua
 * possível sem coordenadas (RN-012).
 */
export async function obterLocalizacao(
  opcoes: { tempoMs?: number } = {},
): Promise<ResultadoDaLocalizacao> {
  try {
    const permissao = await Location.requestForegroundPermissionsAsync();
    if (!permissao.granted) {
      return { estado: 'negada', podePedirDeNovo: permissao.canAskAgain };
    }
    if (!(await Location.hasServicesEnabledAsync())) {
      return { estado: 'desativada' };
    }

    const posicao = await aposTempo(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      opcoes.tempoMs ?? TEMPO_DO_GPS_MS,
    );
    if (posicao === 'tempo') return { estado: 'indisponivel' };

    const coordenadas = {
      latitude: posicao.coords.latitude,
      longitude: posicao.coords.longitude,
    };

    // Sem o endereço sugerido, o usuário digita o logradouro; as coordenadas continuam valendo.
    const { endereco, bairro } = await geocodificar(coordenadas);
    return { estado: 'ok', coordenadas, endereco, bairro };
  } catch {
    return { estado: 'indisponivel' };
  }
}
