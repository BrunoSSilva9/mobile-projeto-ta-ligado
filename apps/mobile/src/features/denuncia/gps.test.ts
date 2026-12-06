import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';

import { bairroMaisProximo } from './api';
import { useGps } from './hooks';

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));

jest.mock('./api', () => ({
  ...jest.requireActual('./api'),
  bairroMaisProximo: jest.fn(),
}));

const loc = Location as jest.Mocked<typeof Location>;
const proximo = bairroMaisProximo as jest.MockedFunction<typeof bairroMaisProximo>;

const MORADA_NOVA = {
  id: 7,
  nome: 'Morada Nova',
  folha: null,
  latitude: -5.329,
  longitude: -49.1,
  distanciaKm: 0.4,
  origem: 'endereco' as const,
};

beforeEach(() => {
  jest.resetAllMocks();
  loc.requestForegroundPermissionsAsync.mockResolvedValue({
    granted: true,
    canAskAgain: true,
  } as never);
  loc.hasServicesEnabledAsync.mockResolvedValue(true);
  loc.getCurrentPositionAsync.mockResolvedValue({
    coords: { latitude: -5.3305, longitude: -49.0965 },
  } as never);
  loc.reverseGeocodeAsync.mockResolvedValue([
    { street: 'Rua Seis', streetNumber: '12', district: 'Morada Nova', city: 'Marabá' },
  ] as never);
  proximo.mockResolvedValue(MORADA_NOVA);
});

describe('useGps: bairro do usuário (RN-025, S-62)', () => {
  it('pergunta à API o bairro levando o nome do bairro do endereço do celular', async () => {
    const { result } = await renderHook(() => useGps());

    await waitFor(() => expect(result.current.bairroSugerido).toEqual(MORADA_NOVA));
    expect(result.current.endereco).toBe('Rua Seis, 12');
    expect(proximo).toHaveBeenCalledWith({ latitude: -5.3305, longitude: -49.0965 }, 'Morada Nova');
  });

  it('sem o nome do bairro no endereço, pergunta só pela posição', async () => {
    loc.reverseGeocodeAsync.mockResolvedValue([{ street: 'Rua Seis' }] as never);
    const { result } = await renderHook(() => useGps());

    await waitFor(() => expect(result.current.bairroSugerido).not.toBeNull());
    expect(proximo).toHaveBeenCalledWith({ latitude: -5.3305, longitude: -49.0965 }, null);
  });

  it('ao mover o pino, lê de novo o bairro do novo ponto', async () => {
    const { result } = await renderHook(() => useGps());
    await waitFor(() => expect(result.current.bairroSugerido).not.toBeNull());

    loc.reverseGeocodeAsync.mockResolvedValue([
      { district: 'Cidade Nova', city: 'Marabá' },
    ] as never);
    const cidadeNova = { ...MORADA_NOVA, id: 3, nome: 'Cidade Nova' };
    proximo.mockResolvedValue(cidadeNova);

    await act(async () => result.current.mover({ latitude: -5.36, longitude: -49.12 }));

    await waitFor(() => expect(result.current.bairroSugerido).toEqual(cidadeNova));
    expect(result.current.coordenadas).toEqual({ latitude: -5.36, longitude: -49.12 });
    expect(proximo).toHaveBeenLastCalledWith({ latitude: -5.36, longitude: -49.12 }, 'Cidade Nova');
  });
});
