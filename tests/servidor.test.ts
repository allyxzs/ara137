import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("porta padrão é 1370", () => assert.equal(PORTA_PADRAO, 1370));

test("GET /api/health", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara137", porta: 1370 });
});

test("GET / serve a página com sliders e trajetória", async () => {
  const r = await fetch(`${base}/`);
  const html = await r.text();
  assert.equal(r.status, 200);
  assert.match(html, /Física do Cotidiano/);
  assert.match(html, /type="range"/);
  assert.match(html, /id="ceu"/);
});

test("GET /api/demo", async () => {
  const r = await fetch(`${base}/api/demo`);
  const d = (await r.json()) as { agente: string };
  assert.equal(d.agente, "ara137");
});

test("POST /api/simular calcula o lançamento", async () => {
  const r = await fetch(`${base}/api/simular`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ velocidadeInicial: 20, anguloGraus: 45 }),
  });
  const d = (await r.json()) as { ok: boolean; resultado: { alcance: number } };
  assert.equal(d.ok, true);
  assert.ok(Math.abs(d.resultado.alcance - 40.79) < 0.05);
});

test("POST /api/queda e erros são tratados", async () => {
  const ok = await fetch(`${base}/api/queda`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ altura: 45 }),
  });
  assert.equal(ok.status, 200);
  const ruim = await fetch(`${base}/api/simular`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ velocidadeInicial: -3, anguloGraus: 45 }),
  });
  assert.equal(ruim.status, 400);
  const naoExiste = await fetch(`${base}/api/nada`);
  assert.equal(naoExiste.status, 404);
});
