import { useState } from 'react';

import { MARCA } from '../marca';

/** Logo do Tá Ligado?: quadrado azul-noite com o raio lima e o nome (como no app). */
export function LogoTaLigado() {
  return (
    <span className="marca__app" role="img" aria-label="Tá Ligado?">
      <span className="marca__quadrado" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M13 2 4 14h6l-1 8 9-12h-6z" />
        </svg>
      </span>
      <span className="marca__nome" aria-hidden="true">
        Tá Ligado?
      </span>
    </span>
  );
}

/**
 * Marca conjunta (S-64): Tá Ligado? × Equatorial Pará. Sem o arquivo da logo, mostra o nome em texto.
 * O aviso de ambiente simulado fica no `AvisoDeSimulacao`, no topo de todas as telas.
 */
export function MarcaConjunta({ grande = false }: { grande?: boolean }) {
  const [semLogo, setSemLogo] = useState(false);
  return (
    <div
      className={grande ? 'marca marca--grande' : 'marca'}
      role="group"
      aria-label="Tá Ligado? e Equatorial Pará"
    >
      <LogoTaLigado />
      <span className="marca__x" aria-hidden="true">
        ×
      </span>
      {semLogo ? (
        <span className="marca__texto">{MARCA.nomeCompleto}</span>
      ) : (
        <img
          className="marca__equatorial"
          src={MARCA.logo.src}
          alt={MARCA.logo.alt}
          width={MARCA.logo.largura}
          height={MARCA.logo.altura}
          onError={() => setSemLogo(true)}
        />
      )}
    </div>
  );
}
