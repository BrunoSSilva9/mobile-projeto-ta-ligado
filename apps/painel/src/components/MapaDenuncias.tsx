import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Link } from 'react-router-dom';

import {
  CENTRO_DE_MARABA,
  classeDoPino,
  temCoordenadas,
  type ClasseDoPino,
} from '../features/denuncias/mapa';
import {
  nomeDoBairro,
  rotuloDoStatus,
  rotuloDoTipo,
  type DenunciaDoPainel,
} from '../features/denuncias/tipos';
import { Icone } from './Icone';
import { svgDoIcone, type NomeDoIcone } from './icones';

const ICONE_DO_PINO: Record<ClasseDoPino, NomeDoIcone> = {
  'sem-energia': 'sem-energia',
  oscilando: 'oscilando',
  encerrada: 'visto',
};

/** Marcador com ícone dentro: círculo (em aberto) ou quadrado (encerrada); prioritária com anel. */
function iconeDoPino(d: DenunciaDoPainel) {
  const classe = classeDoPino(d);
  return L.divIcon({
    className: `pino pino--${classe}${d.prioritaria ? ' pino--prioritaria' : ''}`,
    html: svgDoIcone(ICONE_DO_PINO[classe], 18),
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });
}

/**
 * Mapa Leaflet + OpenStreetMap com um pino por denúncia que tem coordenadas (RF-028). As sem
 * coordenadas (GPS negado, RN-012) aparecem só na lista.
 */
export function MapaDenuncias({ denuncias }: { denuncias: readonly DenunciaDoPainel[] }) {
  const comCoordenadas = denuncias.filter(temCoordenadas);
  const semCoordenadas = denuncias.length - comCoordenadas.length;

  return (
    <div className="mapa-bloco">
      <div className="mapa" role="region" aria-label="Mapa das denúncias">
        <MapContainer
          center={CENTRO_DE_MARABA}
          zoom={12}
          scrollWheelZoom
          style={{ height: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {comCoordenadas.map((d) => (
            <Marker key={d.id} position={[d.latitude, d.longitude]} icon={iconeDoPino(d)}>
              <Popup>
                <strong>{d.protocolo}</strong>
                <br />
                {rotuloDoTipo(d.tipo)} · {rotuloDoStatus(d.status)}
                <br />
                {nomeDoBairro(d.bairro)}, {d.logradouro}
                <br />
                <Link to={`/denuncias/${d.id}`}>Abrir denúncia</Link>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <ul className="legenda" aria-label="Legenda do mapa">
        <li>
          <span className="pino pino--sem-energia pino--legenda" aria-hidden="true">
            <Icone nome="sem-energia" tamanho={16} />
          </span>
          Sem energia (em aberto)
        </li>
        <li>
          <span className="pino pino--oscilando pino--legenda" aria-hidden="true">
            <Icone nome="oscilando" tamanho={16} />
          </span>
          Oscilação (em aberto)
        </li>
        <li>
          <span className="pino pino--encerrada pino--legenda" aria-hidden="true">
            <Icone nome="visto" tamanho={16} />
          </span>
          Encerrada
        </li>
        <li>
          <span className="pino pino--prioritaria pino--legenda pino--anel" aria-hidden="true" />
          Anel azul: prioritária
        </li>
      </ul>
      {semCoordenadas > 0 ? (
        <p className="muted" role="status">
          {semCoordenadas === 1
            ? '1 denúncia sem coordenadas aparece só na lista.'
            : `${semCoordenadas} denúncias sem coordenadas aparecem só na lista.`}
        </p>
      ) : null}
    </div>
  );
}
