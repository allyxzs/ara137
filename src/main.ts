// main.ts — CLI do ARA 137 · Física do Cotidiano.
// Comandos: demo · simular <arquivo.json> · grafico · serve · --version

import { readFileSync } from "node:fs";
import { textoDemo } from "./demo.ts";
import { gerarGraficoSvg } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";
import { simularLancamento, validarEntradaLancamento, ErroFisica } from "./fisica.ts";

function ajuda(): string {
  return [
    "ARA 137 · Física do Cotidiano — movimento, energia e forças no mundo real",
    "",
    "Uso:",
    "  ara137 demo                      demonstração determinística offline",
    "  ara137 simular <arquivo.json>    simula um lançamento (velocidadeInicial, anguloGraus,",
    "                                   alturaInicial?, massaKg?, gravidade?)",
    "  ara137 grafico                   imprime o SVG da trajetória da demo",
    `  ara137 serve [porta]             painel local em 127.0.0.1 (padrão ${PORTA_PADRAO})`,
    "  ara137 --version                 versão",
    "",
  ].join("\n");
}

function main(argv: string[]): number {
  const [comando, ...resto] = argv;
  try {
    switch (comando) {
      case undefined:
      case "--help":
      case "-h":
      case "ajuda":
        process.stdout.write(ajuda());
        return 0;
      case "--version":
      case "-v":
        console.log(`ara137 ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(textoDemo());
        return 0;
      case "grafico":
        process.stdout.write(gerarGraficoSvg());
        return 0;
      case "simular": {
        const arquivo = resto[0];
        if (!arquivo) throw new ErroFisica("uso: ara137 simular <arquivo.json>");
        let dados: unknown;
        try {
          dados = JSON.parse(readFileSync(arquivo, "utf8"));
        } catch {
          throw new ErroFisica(`não consegui ler JSON válido de ${arquivo}`);
        }
        if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
          throw new ErroFisica("o arquivo precisa conter um objeto JSON");
        }
        const r = simularLancamento(validarEntradaLancamento(dados as Record<string, unknown>));
        console.log(JSON.stringify(r, null, 2));
        return 0;
      }
      case "serve": {
        const porta = resto[0] ? Number(resto[0]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroFisica("porta inválida");
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        process.stderr.write(ajuda());
        return 2;
    }
  } catch (erro) {
    console.error(`erro: ${erro instanceof Error ? erro.message : String(erro)}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
