import { test } from "node:test";
import assert from "node:assert/strict";
import { executarDemo, textoDemo, DATA_REFERENCIA } from "../src/demo.ts";
import { gerarGraficoSvg } from "../src/grafico.ts";

test("demo é determinística e traz os quatro cenários", () => {
  assert.deepEqual(executarDemo(), executarDemo());
  assert.equal(textoDemo(), textoDemo());
  const d = executarDemo();
  assert.equal(d.dataReferencia, DATA_REFERENCIA);
  assert.ok(d.chuteDeFutebol.alcance > 40);
  assert.equal(d.leitura.length, 4);
  assert.match(textoDemo(), /Física do Cotidiano/);
});

test("gráfico é SVG determinístico com a trajetória", () => {
  const svg = gerarGraficoSvg();
  assert.equal(svg, gerarGraficoSvg());
  assert.match(svg, /^<svg /);
  assert.match(svg, /<polyline /);
  assert.match(svg, /Trajetória do chute/);
});
