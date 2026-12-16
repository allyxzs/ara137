// fisica.ts — núcleo do ARA 137 · Física do Cotidiano.
// Movimento, energia e forças no mundo real, com as fórmulas da
// mecânica clássica em unidades do SI. Sem resistência do ar (o
// modelo ideal da sala de aula) — e isso é dito, não escondido.

export const GRAVIDADE_TERRA = 9.80665; // m/s²

export class ErroFisica extends Error {}

function exigir(condicao: boolean, mensagem: string): void {
  if (!condicao) throw new ErroFisica(mensagem);
}
function finito(valor: number, nome: string): number {
  exigir(typeof valor === "number" && Number.isFinite(valor), `${nome} precisa ser um número finito`);
  return valor;
}

export interface EntradaLancamento {
  velocidadeInicial: number; // m/s
  anguloGraus: number; // 0–90
  alturaInicial?: number; // m, padrão 0
  gravidade?: number; // m/s², padrão Terra
  massaKg?: number; // para energia, padrão 1
}

export interface PontoTrajetoria { t: number; x: number; y: number; vy: number }

export interface ResultadoLancamento {
  velocidadeInicial: number;
  anguloGraus: number;
  alturaInicial: number;
  gravidade: number;
  vx: number;
  vyInicial: number;
  tempoSubida: number;
  alturaMaxima: number;
  tempoTotal: number;
  alcance: number;
  velocidadeImpacto: number;
  energiaCineticaInicial: number;
  energiaPotencialMaxima: number;
  trajetoria: PontoTrajetoria[];
}

export function simularLancamento(entrada: EntradaLancamento): ResultadoLancamento {
  const v0 = finito(entrada.velocidadeInicial, "velocidadeInicial");
  const angulo = finito(entrada.anguloGraus, "anguloGraus");
  const h0 = finito(entrada.alturaInicial ?? 0, "alturaInicial");
  const g = finito(entrada.gravidade ?? GRAVIDADE_TERRA, "gravidade");
  const massa = finito(entrada.massaKg ?? 1, "massaKg");
  exigir(v0 > 0, "velocidadeInicial precisa ser maior que zero");
  exigir(angulo >= 0 && angulo <= 90, "anguloGraus precisa estar entre 0 e 90");
  exigir(h0 >= 0, "alturaInicial não pode ser negativa");
  exigir(g > 0, "gravidade precisa ser maior que zero");
  exigir(massa > 0, "massaKg precisa ser maior que zero");

  const rad = (angulo * Math.PI) / 180;
  const vx = v0 * Math.cos(rad);
  const vy0 = v0 * Math.sin(rad);
  const tempoSubida = vy0 / g;
  const alturaMaxima = h0 + (vy0 * vy0) / (2 * g);
  // Raiz positiva de h0 + vy0·t − g·t²/2 = 0.
  const tempoTotal = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
  const alcance = vx * tempoTotal;
  const vyImpacto = vy0 - g * tempoTotal;
  const velocidadeImpacto = Math.hypot(vx, vyImpacto);

  const trajetoria: PontoTrajetoria[] = [];
  const passos = 24;
  for (let i = 0; i <= passos; i++) {
    const t = (tempoTotal * i) / passos;
    trajetoria.push({
      t: arredondar(t),
      x: arredondar(vx * t),
      y: arredondar(Math.max(0, h0 + vy0 * t - (g * t * t) / 2)),
      vy: arredondar(vy0 - g * t),
    });
  }

  return {
    velocidadeInicial: v0,
    anguloGraus: angulo,
    alturaInicial: h0,
    gravidade: g,
    vx: arredondar(vx),
    vyInicial: arredondar(vy0),
    tempoSubida: arredondar(tempoSubida),
    alturaMaxima: arredondar(alturaMaxima),
    tempoTotal: arredondar(tempoTotal),
    alcance: arredondar(alcance),
    velocidadeImpacto: arredondar(velocidadeImpacto),
    energiaCineticaInicial: arredondar(energiaCinetica(massa, v0)),
    energiaPotencialMaxima: arredondar(energiaPotencial(massa, alturaMaxima, g)),
    trajetoria,
  };
}

export interface ResultadoQueda {
  altura: number;
  gravidade: number;
  tempoQueda: number;
  velocidadeFinal: number;
  velocidadeFinalKmh: number;
}

export function quedaLivre(altura: number, gravidade: number = GRAVIDADE_TERRA): ResultadoQueda {
  finito(altura, "altura");
  finito(gravidade, "gravidade");
  exigir(altura >= 0, "altura não pode ser negativa");
  exigir(gravidade > 0, "gravidade precisa ser maior que zero");
  const tempo = Math.sqrt((2 * altura) / gravidade);
  const v = gravidade * tempo;
  return {
    altura,
    gravidade,
    tempoQueda: arredondar(tempo),
    velocidadeFinal: arredondar(v),
    velocidadeFinalKmh: arredondar(msParaKmh(v)),
  };
}

export function energiaCinetica(massaKg: number, velocidade: number): number {
  exigir(massaKg > 0, "massaKg precisa ser maior que zero");
  finito(velocidade, "velocidade");
  return (massaKg * velocidade * velocidade) / 2;
}

export function energiaPotencial(massaKg: number, altura: number, gravidade: number = GRAVIDADE_TERRA): number {
  exigir(massaKg > 0, "massaKg precisa ser maior que zero");
  exigir(altura >= 0, "altura não pode ser negativa");
  return massaKg * gravidade * altura;
}

export interface ResultadoForca {
  massaKg: number;
  aceleracao: number;
  forcaResultante: number; // N, F = m·a
  peso: number; // N
  atritoMaximo: number | null; // N, μ·m·g quando μ é dado
}

export function analisarForcas(massaKg: number, aceleracao: number, coeficienteAtrito?: number): ResultadoForca {
  exigir(massaKg > 0, "massaKg precisa ser maior que zero");
  finito(aceleracao, "aceleracao");
  let atrito: number | null = null;
  if (coeficienteAtrito !== undefined) {
    finito(coeficienteAtrito, "coeficienteAtrito");
    exigir(coeficienteAtrito >= 0 && coeficienteAtrito <= 2, "coeficienteAtrito precisa estar entre 0 e 2");
    atrito = arredondar(coeficienteAtrito * massaKg * GRAVIDADE_TERRA);
  }
  return {
    massaKg,
    aceleracao,
    forcaResultante: arredondar(massaKg * aceleracao),
    peso: arredondar(massaKg * GRAVIDADE_TERRA),
    atritoMaximo: atrito,
  };
}

export function velocidadeMedia(distanciaMetros: number, tempoSegundos: number): number {
  exigir(distanciaMetros >= 0, "distanciaMetros não pode ser negativa");
  exigir(tempoSegundos > 0, "tempoSegundos precisa ser maior que zero");
  return distanciaMetros / tempoSegundos;
}

export function distanciaFrenagem(velocidadeMs: number, desaceleracao: number): number {
  exigir(velocidadeMs >= 0, "velocidadeMs não pode ser negativa");
  exigir(desaceleracao > 0, "desaceleracao precisa ser maior que zero");
  return (velocidadeMs * velocidadeMs) / (2 * desaceleracao);
}

export function msParaKmh(v: number): number { return v * 3.6; }
export function kmhParaMs(v: number): number { return v / 3.6; }

export function arredondar(v: number, casas = 4): number {
  const f = 10 ** casas;
  return Math.round(v * f) / f;
}

export function validarEntradaLancamento(dados: Record<string, unknown>): EntradaLancamento {
  const numero = (chave: string, obrigatorio: boolean): number | undefined => {
    const v = dados[chave];
    if (v === undefined) {
      if (obrigatorio) throw new ErroFisica(`campo obrigatório ausente: ${chave}`);
      return undefined;
    }
    if (typeof v !== "number") throw new ErroFisica(`campo ${chave} precisa ser número`);
    return v;
  };
  const entrada: EntradaLancamento = {
    velocidadeInicial: numero("velocidadeInicial", true) as number,
    anguloGraus: numero("anguloGraus", true) as number,
  };
  const h = numero("alturaInicial", false); if (h !== undefined) entrada.alturaInicial = h;
  const g = numero("gravidade", false); if (g !== undefined) entrada.gravidade = g;
  const m = numero("massaKg", false); if (m !== undefined) entrada.massaKg = m;
  return entrada;
}
