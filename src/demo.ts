// demo.ts — demonstração determinística e offline do ARA 137.
// Dados fictícios fixos, data de referência fixa: a saída é sempre
// a mesma, byte a byte, em qualquer máquina.

import {
  simularLancamento,
  quedaLivre,
  analisarForcas,
  distanciaFrenagem,
  kmhParaMs,
  msParaKmh,
  arredondar,
} from "./fisica.ts";

export const DATA_REFERENCIA = "2026-12-16";

export interface ResultadoDemo {
  agente: string;
  dataReferencia: string;
  chuteDeFutebol: ReturnType<typeof simularLancamento>;
  pedraDoPenhasco: ReturnType<typeof quedaLivre>;
  empurrandoOGuardaRoupa: ReturnType<typeof analisarForcas>;
  frenagemUrbana: { velocidadeKmh: number; desaceleracao: number; distanciaMetros: number };
  leitura: string[];
}

export function executarDemo(): ResultadoDemo {
  const chute = simularLancamento({
    velocidadeInicial: 22, anguloGraus: 38, alturaInicial: 0, massaKg: 0.43,
  });
  const pedra = quedaLivre(45);
  const guardaRoupa = analisarForcas(60, 0.5, 0.4);
  const frenagem = {
    velocidadeKmh: 50,
    desaceleracao: 6,
    distanciaMetros: arredondar(distanciaFrenagem(kmhParaMs(50), 6)),
  };
  const br = (v: number, casas = 1) =>
    v.toFixed(casas).replace(".", ",");
  return {
    agente: "ara137",
    dataReferencia: DATA_REFERENCIA,
    chuteDeFutebol: chute,
    pedraDoPenhasco: pedra,
    empurrandoOGuardaRoupa: guardaRoupa,
    frenagemUrbana: frenagem,
    leitura: [
      `Um chute a 22 m/s (${br(msParaKmh(22), 0)} km/h) a 38° fica ${br(chute.tempoTotal, 2)} s no ar, sobe ${br(chute.alturaMaxima)} m e pousa a ${br(chute.alcance)} m — sem contar o ar, que na prática encurta um pouco.`,
      `Uma pedra solta de 45 m leva ${br(pedra.tempoQueda, 2)} s para cair e chega a ${br(pedra.velocidadeFinalKmh, 0)} km/h.`,
      `Para acelerar um guarda-roupa de 60 kg a 0,5 m/s² bastam ${br(guardaRoupa.forcaResultante, 0)} N de força resultante — mas vencer o atrito parado pode pedir até ${br(guardaRoupa.atritoMaximo ?? 0, 0)} N.`,
      `A 50 km/h, freando forte (6 m/s²), o carro ainda anda ${br(frenagem.distanciaMetros)} m até parar. Dobrar a velocidade quadruplica essa distância.`,
    ],
  };
}

export function textoDemo(): string {
  const d = executarDemo();
  const linhas = [
    "ARA 137 · Física do Cotidiano — demonstração (offline, dados fixos)",
    `Data de referência: ${d.dataReferencia}`,
    "",
    ...d.leitura.map((l) => `• ${l}`),
    "",
    "Modelo ideal: sem resistência do ar, gravidade da Terra (9,80665 m/s²).",
  ];
  return linhas.join("\n") + "\n";
}
