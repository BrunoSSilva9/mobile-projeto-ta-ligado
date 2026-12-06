/**
 * Bairros de Marabá-PA para o MVP acadêmico (RN-021, decisão S-65, pendência PEN-07).
 *
 * ⚠️ AS COORDENADAS SÃO APROXIMADAS e servem só para o app sugerir e mostrar o bairro. A equipe deve
 * revisá-las antes de qualquer uso real. Não use estes valores como referência geográfica oficial.
 *
 * Nomes: Wikipédia, "Lista de bairros de Marabá" (baseada no Plano Diretor, Lei 17.213/2006, revisão
 * de 2018, e no IBGE 2010): 102 bairros urbanos. Não há contagem oficial. Os 11 distritos rurais ficam
 * de fora. A Nova Marabá é dividida em folhas, e cada folha é um item ("Nova Marabá", "Folha NN").
 *
 * Coordenadas:
 * - sem comentário: ponto do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL) ou do Nominatim; nas
 *   folhas, a mediana dos pontos "Folha NN Quadra X" do mapa;
 * - "aprox.": não há dado aberto; é o centro do núcleo (Velha Marabá, Cidade Nova, Nova Marabá,
 *   São Félix ou Morada Nova) com um pequeno deslocamento. Esses bairros continuam sendo achados pelo
 *   NOME (decisão S-62); a coordenada só vale quando o endereço do celular não traz o bairro.
 */
export type BairroSeed = {
  nome: string;
  folha: string | null;
  latitude: number;
  longitude: number;
};

/** Os 6 primeiros são de núcleos diferentes: o seed de demonstração usa os 6 primeiros. */
export const bairros: BairroSeed[] = [
  { nome: 'Nova Marabá', folha: 'Folha 28', latitude: -5.34943, longitude: -49.0915 },
  { nome: 'Cidade Nova', folha: null, latitude: -5.37007, longitude: -49.12934 },
  { nome: 'Morada Nova', folha: null, latitude: -5.21095, longitude: -49.04557 },
  { nome: 'São Félix Pioneiro', folha: null, latitude: -5.29706, longitude: -49.07749 },
  { nome: 'Centro', folha: null, latitude: -5.34595, longitude: -49.13337 }, // aprox.
  { nome: 'Laranjeiras', folha: null, latitude: -5.37977, longitude: -49.13599 },
  { nome: 'Agrópolis INCRA', folha: null, latitude: -5.37197, longitude: -49.12917 }, // aprox.
  { nome: 'Amapá', folha: null, latitude: -5.36181, longitude: -49.12502 },
  { nome: 'Bairro da Paz', folha: null, latitude: -5.38955, longitude: -49.11926 },
  { nome: 'Belo Horizonte', folha: null, latitude: -5.37716, longitude: -49.11641 },
  { nome: 'Bom Planalto', folha: null, latitude: -5.38298, longitude: -49.12584 },
  { nome: 'Carajás I', folha: null, latitude: -5.36843, longitude: -49.12808 }, // aprox.
  { nome: 'Carajás II', folha: null, latitude: -5.37045, longitude: -49.13151 }, // aprox.
  { nome: 'Castanheira I', folha: null, latitude: -5.37259, longitude: -49.12816 }, // aprox.
  { nome: 'Castanheira II', folha: null, latitude: -5.36734, longitude: -49.12848 }, // aprox.
  { nome: 'Filadélfia', folha: null, latitude: -5.36845, longitude: -49.10005 },
  { nome: 'Fronteira', folha: null, latitude: -5.37132, longitude: -49.12738 }, // aprox.
  { nome: 'Independência', folha: null, latitude: -5.39842, longitude: -49.13592 },
  { nome: 'Jardim Alvorada', folha: null, latitude: -5.37154, longitude: -49.13188 }, // aprox.
  { nome: 'Jardim Bela Vista', folha: null, latitude: -5.38786, longitude: -49.14992 },
  { nome: 'Jardim Imperial', folha: null, latitude: -5.37985, longitude: -49.15407 },
  { nome: 'Jardim São João', folha: null, latitude: -5.36773, longitude: -49.12997 }, // aprox.
  { nome: 'Jardim União', folha: null, latitude: -5.39226, longitude: -49.14436 },
  { nome: 'Jardim Vitória', folha: null, latitude: -5.37231, longitude: -49.1305 }, // aprox.
  { nome: 'Liberdade', folha: null, latitude: -5.3887, longitude: -49.13606 },
  { nome: 'Newton Miranda', folha: null, latitude: -5.38173, longitude: -49.1491 },
  { nome: 'Novo Horizonte', folha: null, latitude: -5.36692, longitude: -49.11703 },
  { nome: 'Novo Planalto', folha: null, latitude: -5.36918, longitude: -49.12688 }, // aprox.
  { nome: 'Quindangues', folha: null, latitude: -5.36892, longitude: -49.13059 }, // aprox.
  { nome: 'São Miguel da Conquista', folha: null, latitude: -5.37785, longitude: -49.10757 },
  { nome: 'Vale do Itacaiúnas', folha: null, latitude: -5.36904, longitude: -49.13183 }, // aprox.
  { nome: 'Vila São José', folha: null, latitude: -5.36873, longitude: -49.18546 },
  { nome: 'Feirinha', folha: null, latitude: -5.2129, longitude: -49.04452 },
  { nome: 'Gabriel Pimenta', folha: null, latitude: -5.21285, longitude: -49.0454 }, // aprox.
  { nome: 'Jardim Coelhão', folha: null, latitude: -5.2122, longitude: -49.04361 }, // aprox.
  { nome: 'Jardim do Éden', folha: null, latitude: -5.2098, longitude: -49.04682 }, // aprox.
  { nome: 'Nativa', folha: null, latitude: -5.21492, longitude: -49.04394 },
  { nome: 'Onze', folha: null, latitude: -5.21133, longitude: -49.04774 }, // aprox.
  { nome: 'Resende', folha: null, latitude: -5.24201, longitude: -49.05177 },
  { nome: 'Tiradentes', folha: null, latitude: -5.20931, longitude: -49.04431 }, // aprox.
  { nome: 'Alzira Mutran', folha: null, latitude: -5.33847, longitude: -49.09636 }, // aprox.
  { nome: 'Araguaia', folha: null, latitude: -5.35319, longitude: -49.07033 },
  { nome: 'Bases Militares de Marabá', folha: null, latitude: -5.34186, longitude: -49.09627 }, // aprox.
  { nome: 'Cidade Jardim', folha: null, latitude: -5.36506, longitude: -49.03296 },
  { nome: 'Delta Park', folha: null, latitude: -5.37476, longitude: -49.05032 },
  { nome: 'Folha Industrial', folha: null, latitude: -5.35672, longitude: -49.09678 },
  { nome: 'Ipiranga', folha: null, latitude: -5.33728, longitude: -49.09573 }, // aprox.
  { nome: 'Morumbi', folha: null, latitude: -5.34087, longitude: -49.09315 }, // aprox.
  { nome: 'Nossa Senhora Aparecida', folha: null, latitude: -5.33316, longitude: -49.07373 },
  { nome: 'Novo Paraíso', folha: null, latitude: -5.33798, longitude: -49.09385 }, // aprox.
  { nome: 'Total Ville', folha: null, latitude: -5.37293, longitude: -49.04157 },
  { nome: 'Varjão', folha: null, latitude: -5.34, longitude: -49.09727 }, // aprox.
  { nome: 'Vila Lafaiete', folha: null, latitude: -5.34152, longitude: -49.09494 }, // aprox.
  { nome: 'Vila Militar Castelo Branco', folha: null, latitude: -5.34448, longitude: -49.11626 },
  { nome: 'Vila Militar Costa e Silva', folha: null, latitude: -5.33608, longitude: -49.11058 },
  { nome: 'Vila Militar Médici', folha: null, latitude: -5.33429, longitude: -49.10667 },
  { nome: 'Nova Marabá', folha: 'Folha 01', latitude: -5.33873, longitude: -49.09265 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 05', latitude: -5.32938, longitude: -49.08808 },
  { nome: 'Nova Marabá', folha: 'Folha 06', latitude: -5.32452, longitude: -49.10154 },
  { nome: 'Nova Marabá', folha: 'Folha 07', latitude: -5.32726, longitude: -49.08853 },
  { nome: 'Nova Marabá', folha: 'Folha 08', latitude: -5.3223, longitude: -49.08836 },
  { nome: 'Nova Marabá', folha: 'Folha 09', latitude: -5.33311, longitude: -49.08606 },
  { nome: 'Nova Marabá', folha: 'Folha 10', latitude: -5.34056, longitude: -49.09307 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 11', latitude: -5.34411, longitude: -49.0894 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 12', latitude: -5.33886, longitude: -49.08972 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 13', latitude: -5.32754, longitude: -49.10487 },
  { nome: 'Nova Marabá', folha: 'Folha 14', latitude: -5.34572, longitude: -49.10405 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 15', latitude: -5.33718, longitude: -49.10327 },
  { nome: 'Nova Marabá', folha: 'Folha 16', latitude: -5.33744, longitude: -49.09911 },
  { nome: 'Nova Marabá', folha: 'Folha 17', latitude: -5.33737, longitude: -49.09013 },
  { nome: 'Nova Marabá', folha: 'Folha 18', latitude: -5.34027, longitude: -49.09217 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 19', latitude: -5.33962, longitude: -49.08499 },
  { nome: 'Nova Marabá', folha: 'Folha 20', latitude: -5.34557, longitude: -49.0911 },
  { nome: 'Nova Marabá', folha: 'Folha 21', latitude: -5.3371, longitude: -49.09687 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 22', latitude: -5.33894, longitude: -49.09955 },
  { nome: 'Nova Marabá', folha: 'Folha 23', latitude: -5.34045, longitude: -49.1056 },
  { nome: 'Nova Marabá', folha: 'Folha 25', latitude: -5.33473, longitude: -49.11639 },
  { nome: 'Nova Marabá', folha: 'Folha 26', latitude: -5.34442, longitude: -49.10596 },
  { nome: 'Nova Marabá', folha: 'Folha 27', latitude: -5.34584, longitude: -49.09923 },
  { nome: 'Nova Marabá', folha: 'Folha 29', latitude: -5.35198, longitude: -49.08425 },
  { nome: 'Nova Marabá', folha: 'Folha 30', latitude: -5.35511, longitude: -49.08354 },
  { nome: 'Nova Marabá', folha: 'Folha 31', latitude: -5.35152, longitude: -49.09511 },
  { nome: 'Nova Marabá', folha: 'Folha 32', latitude: -5.34766, longitude: -49.1025 },
  { nome: 'Nova Marabá', folha: 'Folha 33', latitude: -5.35184, longitude: -49.1042 },
  { nome: 'Nova Marabá', folha: 'Folha 34', latitude: -5.34273, longitude: -49.09551 }, // aprox.
  { nome: 'Nova Marabá', folha: 'Folha 35', latitude: -5.35971, longitude: -49.0932 },
  { nome: 'Francolândia', folha: null, latitude: -5.29591, longitude: -49.07874 }, // aprox.
  { nome: 'Geladinho', folha: null, latitude: -5.29839, longitude: -49.09538 },
  { nome: 'Magalhães I', folha: null, latitude: -5.29603, longitude: -49.07998 }, // aprox.
  { nome: 'Magalhães II', folha: null, latitude: -5.29958, longitude: -49.07631 }, // aprox.
  { nome: 'Norte', folha: null, latitude: -5.29617, longitude: -49.07503 }, // aprox.
  { nome: 'Novo Progresso', folha: null, latitude: -5.29896, longitude: -49.07732 }, // aprox.
  { nome: 'Novo São Félix', folha: null, latitude: -5.29542, longitude: -49.07623 }, // aprox.
  { nome: 'Paris', folha: null, latitude: -5.29744, longitude: -49.07966 }, // aprox.
  { nome: 'Parque do Araguaia', folha: null, latitude: -5.29433, longitude: -49.07663 }, // aprox.
  { nome: 'São Félix II', folha: null, latitude: -5.2983, longitude: -49.07554 }, // aprox.
  { nome: 'São Félix III', folha: null, latitude: -5.29472, longitude: -49.07812 }, // aprox.
  { nome: 'Vale do Tocantins', folha: null, latitude: -5.2993, longitude: -49.07865 }, // aprox.
  { nome: 'Francisco Coelho', folha: null, latitude: -5.34897, longitude: -49.13519 },
  { nome: 'Santa Rita', folha: null, latitude: -5.349, longitude: -49.13195 }, // aprox.
  { nome: 'Santa Rosa', folha: null, latitude: -5.34546, longitude: -49.13086 }, // aprox.
  { nome: 'Vila Canaã', folha: null, latitude: -5.34748, longitude: -49.13429 }, // aprox.
];
