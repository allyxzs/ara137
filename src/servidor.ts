// servidor.ts — HTTP local do ARA 137, só em 127.0.0.1:1370.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import {
  simularLancamento,
  quedaLivre,
  validarEntradaLancamento,
  ErroFisica,
} from "./fisica.ts";

export const PORTA_PADRAO = 1370;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 64 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroFisica("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  let dados: unknown;
  try {
    dados = JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroFisica("corpo não é JSON válido");
  }
  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
    throw new ErroFisica("corpo precisa ser um objeto JSON");
  }
  return dados as Record<string, unknown>;
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const caminho = url.pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        const html = paginaHtml();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        return responderJson(res, 200, { ok: true, agente: "ara137", porta: PORTA_PADRAO });
      }
      if (caminho === "/api/demo") {
        return responderJson(res, 200, executarDemo());
      }
      if (caminho === "/api/simular") {
        if (req.method !== "POST") return responderJson(res, 405, { ok: false, erro: "use POST" });
        const corpo = await lerJson(req);
        const resultado = simularLancamento(validarEntradaLancamento(corpo));
        return responderJson(res, 200, { ok: true, resultado });
      }
      if (caminho === "/api/queda") {
        if (req.method !== "POST") return responderJson(res, 405, { ok: false, erro: "use POST" });
        const corpo = await lerJson(req);
        const altura = corpo["altura"];
        if (typeof altura !== "number") throw new ErroFisica("campo altura precisa ser número");
        return responderJson(res, 200, { ok: true, resultado: quedaLivre(altura) });
      }
      return responderJson(res, 404, { ok: false, erro: "rota não encontrada" });
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : "erro inesperado";
      return responderJson(res, 400, { ok: false, erro: mensagem });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 137 · Física do Cotidiano em http://127.0.0.1:${porta} (só local)`);
  });
  return servidor;
}
