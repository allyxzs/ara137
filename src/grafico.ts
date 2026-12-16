// grafico.ts — SVG gerado pelo próprio código: a trajetória do
// chute da demo, desenhada a partir dos pontos calculados.
// Determinístico byte a byte (make check faz o diff).

import { executarDemo } from "./demo.ts";

function n(v: number): string { return v.toFixed(2); }

export function gerarGraficoSvg(): string {
  const demo = executarDemo();
  const r = demo.chuteDeFutebol;
  const W = 880, H = 460, ML = 70, MR = 30, MT = 70, MB = 60;
  const largura = W - ML - MR, altura = H - MT - MB;
  const maxX = Math.max(r.alcance * 1.08, 1);
  const maxY = Math.max(r.alturaMaxima * 1.25, 1);
  const px = (x: number) => ML + (x / maxX) * largura;
  const py = (y: number) => MT + altura - (y / maxY) * altura;
  const pontos = r.trajetoria.map((p) => `${n(px(p.x))},${n(py(p.y))}`).join(" ");
  const grade: string[] = [];
  for (let i = 0; i <= 4; i++) {
    const y = (maxY * i) / 4;
    grade.push(`<line x1="${ML}" y1="${n(py(y))}" x2="${W - MR}" y2="${n(py(y))}" stroke="#1d3557" stroke-width="1"/>`);
    grade.push(`<text x="${ML - 8}" y="${n(py(y) + 4)}" fill="#8fb8dd" font-size="12" text-anchor="end">${y.toFixed(1)} m</text>`);
    const x = (maxX * i) / 4;
    grade.push(`<text x="${n(px(x))}" y="${H - MB + 22}" fill="#8fb8dd" font-size="12" text-anchor="middle">${x.toFixed(0)} m</text>`);
  }
  const topo = r.trajetoria.reduce((a, b) => (b.y > a.y ? b : a));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif">`,
    `<defs><linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#04101f"/><stop offset="1" stop-color="#0a2547"/></linearGradient></defs>`,
    `<rect width="${W}" height="${H}" fill="url(#fundo)"/>`,
    `<text x="${ML}" y="38" fill="#eaf6ff" font-size="22" font-weight="700">Trajetória do chute — 22 m/s a 38°</text>`,
    `<text x="${ML}" y="58" fill="#8fb8dd" font-size="13">alcance ${r.alcance} m · altura máxima ${r.alturaMaxima} m · ${r.tempoTotal} s no ar (sem resistência do ar)</text>`,
    ...grade,
    `<line x1="${ML}" y1="${n(py(0))}" x2="${W - MR}" y2="${n(py(0))}" stroke="#38bdf8" stroke-width="2"/>`,
    `<polyline points="${pontos}" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>`,
    `<circle cx="${n(px(topo.x))}" cy="${n(py(topo.y))}" r="6" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>`,
    `<circle cx="${n(px(r.alcance))}" cy="${n(py(0))}" r="6" fill="#0ea5e9"/>`,
    `<text x="${n(px(topo.x))}" y="${n(py(topo.y) - 14)}" fill="#eaf6ff" font-size="13" text-anchor="middle">topo: ${r.alturaMaxima} m</text>`,
    `<text x="${n(px(r.alcance))}" y="${n(py(0) - 14)}" fill="#eaf6ff" font-size="13" text-anchor="end">pouso: ${r.alcance} m</text>`,
    `</svg>`,
    ``,
  ].join("\n");
}
