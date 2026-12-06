export type Ponto = {
  latitude: number;
  longitude: number;
};

/** Distância máxima, em km, para considerar que o usuário está em Marabá (RN-025). */
export const RAIO_MAXIMO_KM = 15;

const RAIO_TERRA_KM = 6371;

function emRadianos(graus: number): number {
  return (graus * Math.PI) / 180;
}

/** Distância entre dois pontos pela fórmula de Haversine, em quilômetros. */
export function distanciaKm(a: Ponto, b: Ponto): number {
  const dLat = emRadianos(b.latitude - a.latitude);
  const dLon = emRadianos(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(emRadianos(a.latitude)) * Math.cos(emRadianos(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Bairro de centro mais próximo do ponto (RN-025, S-05). Devolve `null` se a lista estiver vazia
 * ou se o mais próximo estiver além de `maxKm` (o usuário então escolhe o bairro manualmente).
 */
export function bairroMaisProximo<T extends Ponto>(
  ponto: Ponto,
  bairros: readonly T[],
  maxKm: number = RAIO_MAXIMO_KM,
): T | null {
  let melhor: T | null = null;
  let menorDistancia = Infinity;
  for (const bairro of bairros) {
    const distancia = distanciaKm(ponto, bairro);
    if (distancia < menorDistancia) {
      menorDistancia = distancia;
      melhor = bairro;
    }
  }
  return melhor !== null && menorDistancia <= maxKm ? melhor : null;
}

/** Prefixos que os mapas às vezes põem (ou tiram) do nome do bairro: "Bairro da Paz", "Residencial…". */
const PREFIXOS_GENERICOS = /^(bairro|residencial|loteamento|conjunto|parque|vila) (?=\S)/;

/**
 * Forma de comparar nomes de bairro vindos de fontes diferentes (lista fixa x endereço do celular):
 * sem acentos, minúsculas, só letras e números, "Folha 08" = "Folha 8", "Fl." = "Folha", e sem
 * prefixo genérico ("Bairro da Paz" = "da paz"). Os dois lados passam pela mesma função.
 */
export function normalizarNomeDeBairro(nome: string): string {
  return nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\bfl\b/g, 'folha')
    .replace(/\b0+(\d)/g, '$1')
    .replace(PREFIXOS_GENERICOS, '');
}

export type BairroComNome = Ponto & { nome: string; folha?: string | null };

export type BairroDoLocal<T> = {
  bairro: T;
  /** `endereco`: achado pelo nome do bairro no endereço do celular; `distancia`: centro mais próximo. */
  origem: 'endereco' | 'distancia';
};

function chavesDoBairro(bairro: BairroComNome): string[] {
  const nomes = [bairro.nome];
  if (bairro.folha) nomes.push(bairro.folha, `${bairro.nome} ${bairro.folha}`);
  return nomes.map(normalizarNomeDeBairro);
}

/**
 * Bairro do usuário (RN-025, decisão S-62). Primeiro pelo **nome** do bairro que veio no endereço do
 * celular (ex.: "Morada Nova"), comparado com a lista fixa; se o nome vale para mais de um item (ex.:
 * "Nova Marabá" e suas folhas), fica o de centro mais próximo. Sem nome, ou sem bairro com esse nome
 * dentro de `maxKm`, usa o centro mais próximo. O raio também vale para o nome, para que um bairro
 * homônimo de outra cidade não seja aceito. Devolve `null` se nada estiver dentro do raio.
 */
export function bairroDoLocal<T extends BairroComNome>(
  ponto: Ponto,
  bairros: readonly T[],
  nomeDoEndereco?: string | null,
  maxKm: number = RAIO_MAXIMO_KM,
): BairroDoLocal<T> | null {
  const chave = nomeDoEndereco ? normalizarNomeDeBairro(nomeDoEndereco) : '';
  if (chave !== '') {
    const comEsseNome = bairros.filter((b) => chavesDoBairro(b).includes(chave));
    const achado = bairroMaisProximo(ponto, comEsseNome, maxKm);
    if (achado) return { bairro: achado, origem: 'endereco' };
  }
  const maisProximo = bairroMaisProximo(ponto, bairros, maxKm);
  return maisProximo ? { bairro: maisProximo, origem: 'distancia' } : null;
}
