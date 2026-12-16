import { test } from "node:test";
import assert from "node:assert/strict";
import {
  simularLancamento,
  quedaLivre,
  energiaCinetica,
  energiaPotencial,
  analisarForcas,
  velocidadeMedia,
  distanciaFrenagem,
  msParaKmh,
  kmhParaMs,
  validarEntradaLancamento,
  ErroFisica,
  GRAVIDADE_TERRA,
} from "../src/fisica.ts";

const perto = (a: number, b: number, tol = 0.01) => Math.abs(a - b) <= tol;

test("lançamento a 45° maximiza o alcance saindo do chão", () => {
  const a45 = simularLancamento({ velocidadeInicial: 20, anguloGraus: 45 });
  const a30 = simularLancamento({ velocidadeInicial: 20, anguloGraus: 30 });
  const a60 = simularLancamento({ velocidadeInicial: 20, anguloGraus: 60 });
  assert.ok(a45.alcance > a30.alcance);
  assert.ok(a45.alcance > a60.alcance);
  // alcance a 45° = v²/g
  assert.ok(perto(a45.alcance, (20 * 20) / GRAVIDADE_TERRA, 0.001));
});

test("ângulos complementares têm o mesmo alcance", () => {
  const a = simularLancamento({ velocidadeInicial: 25, anguloGraus: 30 });
  const b = simularLancamento({ velocidadeInicial: 25, anguloGraus: 60 });
  assert.ok(perto(a.alcance, b.alcance, 0.001));
  assert.ok(b.alturaMaxima > a.alturaMaxima);
});

test("lançamento vertical sobe e volta ao mesmo ponto", () => {
  const r = simularLancamento({ velocidadeInicial: 19.6133, anguloGraus: 90 });
  assert.ok(perto(r.alcance, 0, 0.001));
  assert.ok(perto(r.tempoTotal, 4, 0.01));
  assert.ok(perto(r.alturaMaxima, 19.6133, 0.01));
});

test("altura inicial aumenta tempo de voo e alcance", () => {
  const chao = simularLancamento({ velocidadeInicial: 10, anguloGraus: 0, alturaInicial: 0 });
  const alto = simularLancamento({ velocidadeInicial: 10, anguloGraus: 0, alturaInicial: 20 });
  assert.equal(chao.tempoTotal, 0);
  assert.ok(alto.tempoTotal > 2);
  assert.ok(alto.alcance > 20);
});

test("trajetória começa na origem, termina no alcance e no chão", () => {
  const r = simularLancamento({ velocidadeInicial: 22, anguloGraus: 38 });
  assert.equal(r.trajetoria.length, 25);
  assert.equal(r.trajetoria[0]?.x, 0);
  assert.ok(perto(r.trajetoria.at(-1)?.x ?? -1, r.alcance, 0.001));
  assert.equal(r.trajetoria.at(-1)?.y, 0);
});

test("energia se conserva: cinética inicial vira potencial no topo (vertical)", () => {
  const r = simularLancamento({ velocidadeInicial: 20, anguloGraus: 90, massaKg: 2 });
  assert.ok(perto(r.energiaCineticaInicial, r.energiaPotencialMaxima, 0.01));
});

test("queda livre de 45 m", () => {
  const q = quedaLivre(45);
  assert.ok(perto(q.tempoQueda, Math.sqrt((2 * 45) / GRAVIDADE_TERRA), 0.001));
  assert.ok(perto(q.velocidadeFinalKmh, 107, 1));
  assert.equal(quedaLivre(0).tempoQueda, 0);
});

test("energias e força seguem as fórmulas", () => {
  assert.equal(energiaCinetica(2, 10), 100);
  assert.ok(perto(energiaPotencial(1, 10), GRAVIDADE_TERRA * 10, 0.001));
  const f = analisarForcas(60, 0.5, 0.4);
  assert.equal(f.forcaResultante, 30);
  assert.ok(perto(f.peso, 588.4, 0.1));
  assert.ok(perto(f.atritoMaximo ?? 0, 235.36, 0.1));
  assert.equal(analisarForcas(10, 1).atritoMaximo, null);
});

test("velocidade média, frenagem e conversões", () => {
  assert.equal(velocidadeMedia(100, 10), 10);
  assert.ok(perto(msParaKmh(10), 36));
  assert.ok(perto(kmhParaMs(36), 10));
  const d50 = distanciaFrenagem(kmhParaMs(50), 6);
  const d100 = distanciaFrenagem(kmhParaMs(100), 6);
  assert.ok(perto(d100, 4 * d50, 0.001));
});

test("entradas inválidas são recusadas com erro claro", () => {
  assert.throws(() => simularLancamento({ velocidadeInicial: 0, anguloGraus: 45 }), ErroFisica);
  assert.throws(() => simularLancamento({ velocidadeInicial: 10, anguloGraus: 120 }), ErroFisica);
  assert.throws(() => quedaLivre(-1), ErroFisica);
  assert.throws(() => validarEntradaLancamento({ anguloGraus: 45 }), ErroFisica);
  assert.throws(() => validarEntradaLancamento({ velocidadeInicial: "rápido", anguloGraus: 45 }), ErroFisica);
});
