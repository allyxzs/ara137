// pagina.ts — UI do ARA 137: painel azul-noite de vidro, neon
// azul-céu, trajetória do projétil como herói. Sliders de
// velocidade/ângulo/altura recalculam no navegador (mesmas
// fórmulas do núcleo) e redesenham a curva ao vivo.

export function paginaHtml(): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 137 · Física do Cotidiano</title>
<style>
  :root{--ceu:#38bdf8;--ceu2:#0ea5e9;--texto:#eaf6ff;--muted:#8fb8dd;--vidro:rgba(56,189,248,.08);--borda:rgba(125,211,252,.22)}
  *{box-sizing:border-box} body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--texto);
    background:radial-gradient(900px 500px at 85% -10%,rgba(14,165,233,.35),transparent 60%),
               radial-gradient(700px 500px at -10% 110%,rgba(56,189,248,.18),transparent 60%),
               linear-gradient(160deg,#030d1a,#071c33 55%,#04101f);min-height:100vh}
  .wrap{max-width:1120px;margin:0 auto;padding:28px 20px 48px}
  header{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
  .marca{display:flex;gap:14px;align-items:center}
  .logo{width:54px;height:54px;border-radius:16px;background:linear-gradient(145deg,#0ea5e9,#0369a1);
    display:grid;place-items:center;font-weight:800;font-size:20px;box-shadow:0 0 28px rgba(56,189,248,.45)}
  h1{margin:0;font-size:28px;letter-spacing:-.02em} .sub{color:var(--muted);margin-top:2px}
  nav{display:flex;gap:8px;flex-wrap:wrap}
  .pilula{border:1px solid var(--borda);background:var(--vidro);color:var(--texto);padding:8px 16px;
    border-radius:999px;cursor:pointer;font-size:14px;backdrop-filter:blur(8px)}
  .pilula.ativa{background:linear-gradient(90deg,#0ea5e9,#38bdf8);color:#02141f;font-weight:700;border-color:transparent}
  .heroi{margin-top:22px;border:1px solid var(--borda);border-radius:26px;padding:22px;
    background:linear-gradient(150deg,rgba(56,189,248,.12),rgba(3,13,26,.55));backdrop-filter:blur(14px);
    box-shadow:0 24px 60px rgba(0,0,0,.45)}
  .heroi h2{margin:0 0 4px;font-size:20px}.heroi p{margin:0;color:var(--muted)}
  svg{width:100%;height:auto;display:block;margin-top:10px}
  .grade{display:grid;grid-template-columns:1.15fr .85fr;gap:18px;margin-top:18px}
  @media(max-width:820px){.grade{grid-template-columns:1fr}}
  .cartao{border:1px solid var(--borda);border-radius:22px;padding:20px;background:var(--vidro);backdrop-filter:blur(12px)}
  .cartao h3{margin:0 0 14px;font-size:16px;color:#bae6fd;text-transform:uppercase;letter-spacing:.08em}
  label{display:flex;justify-content:space-between;color:var(--muted);font-size:14px;margin:14px 0 6px}
  label b{color:var(--texto);font-size:16px}
  input[type=range]{width:100%;accent-color:var(--ceu);height:28px}
  .numeros{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .num{border:1px solid var(--borda);border-radius:18px;padding:14px;background:rgba(3,13,26,.45)}
  .num .v{font-size:34px;font-weight:800;letter-spacing:-.03em;color:#f0f9ff}
  .num .v span{font-size:15px;color:var(--ceu);font-weight:700}
  .num .r{color:var(--muted);font-size:13px;margin-top:2px}
  .nota{color:var(--muted);font-size:13px;line-height:1.55;margin-top:16px}
  .mini{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin-top:18px}
  .mini .cartao p{color:var(--muted);line-height:1.55;margin:6px 0 0}
  .mini .grande{font-size:26px;font-weight:800}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="marca"><div class="logo">137</div>
      <div><h1>Física do Cotidiano</h1><div class="sub">movimento, energia e forças no mundo real · local e privado</div></div>
    </div>
    <nav>
      <button class="pilula ativa" data-modo="lancamento">Lançamento</button>
      <button class="pilula" data-modo="queda">Queda livre</button>
      <button class="pilula" data-modo="energia">Energia</button>
    </nav>
  </header>

  <section class="heroi">
    <h2 id="titulo-heroi">A trajetória do chute</h2>
    <p id="desc-heroi">Arraste os controles e veja a parábola mudar. Modelo ideal, sem resistência do ar.</p>
    <svg id="ceu" viewBox="0 0 900 380" role="img" aria-label="Trajetória do projétil"></svg>
  </section>

  <div class="grade">
    <section class="cartao">
      <h3>Controles do lançamento</h3>
      <label>Velocidade inicial <b><span id="v-valor">22</span> m/s · <span id="v-kmh">79</span> km/h</b></label>
      <input id="v" type="range" min="2" max="60" step="1" value="22">
      <label>Ângulo <b><span id="a-valor">38</span>°</b></label>
      <input id="a" type="range" min="0" max="90" step="1" value="38">
      <label>Altura de saída <b><span id="h-valor">0</span> m</b></label>
      <input id="h" type="range" min="0" max="80" step="1" value="0">
      <label>Massa do objeto <b><span id="m-valor">0,43</span> kg</b></label>
      <input id="m" type="range" min="0.1" max="10" step="0.01" value="0.43">
      <p class="nota">A 45° o alcance é máximo (saindo do chão). A energia cinética cresce com o
      quadrado da velocidade: dobrar a velocidade quadruplica a energia — é por isso que
      frear de 100 km/h pede muito mais pista do que frear de 50.</p>
    </section>
    <section class="cartao">
      <h3>O que acontece</h3>
      <div class="numeros">
        <div class="num"><div class="v" id="n-alcance">–</div><div class="r">alcance até pousar</div></div>
        <div class="num"><div class="v" id="n-altura">–</div><div class="r">altura máxima</div></div>
        <div class="num"><div class="v" id="n-tempo">–</div><div class="r">tempo no ar</div></div>
        <div class="num"><div class="v" id="n-impacto">–</div><div class="r">velocidade no pouso</div></div>
        <div class="num"><div class="v" id="n-energia">–</div><div class="r">energia cinética inicial</div></div>
        <div class="num"><div class="v" id="n-vx">–</div><div class="r">velocidade horizontal (constante)</div></div>
      </div>
    </section>
  </div>

  <div class="mini">
    <section class="cartao"><div class="grande">Queda de 45 m</div>
      <p>Uma pedra solta de um penhasco de 45 m leva <b id="queda-tempo">–</b> para cair e chega a
      <b id="queda-vel">–</b>. No vácuo, pena e pedra caem juntas: a massa não entra na conta.</p></section>
    <section class="cartao"><div class="grande">Empurrar o guarda-roupa</div>
      <p>60 kg acelerando a 0,5 m/s² pedem só <b>30 N</b> de força resultante (F = m·a) — o difícil é
      vencer o atrito parado, que pode segurar até <b>235 N</b>.</p></section>
    <section class="cartao"><div class="grande">Frear a 50 km/h</div>
      <p>Freando forte (6 m/s²), o carro ainda anda <b>16,1 m</b> até parar. A 100 km/h seriam
      <b>64,3 m</b>: o dobro da velocidade, o quádruplo da distância.</p></section>
  </div>
  <p class="nota">ARA 137 roda só na sua máquina (127.0.0.1:1370), sem rede externa e sem telemetria.
  As contas são o modelo ideal da mecânica clássica; no mundo real o ar freia um pouco cada voo.</p>
</div>
<script>
const g = 9.80665;
const $ = (id) => document.getElementById(id);
const fmt = (v, casas=1) => v.toLocaleString("pt-BR",{minimumFractionDigits:casas,maximumFractionDigits:casas});
function simular(){
  const v0 = +$("v").value, ang = +$("a").value, h0 = +$("h").value, m = +$("m").value;
  $("v-valor").textContent = v0; $("v-kmh").textContent = Math.round(v0*3.6);
  $("a-valor").textContent = ang; $("h-valor").textContent = h0;
  $("m-valor").textContent = fmt(m,2);
  const rad = ang*Math.PI/180, vx = v0*Math.cos(rad), vy = v0*Math.sin(rad);
  const tempo = (vy + Math.sqrt(vy*vy + 2*g*h0))/g;
  const alcance = vx*tempo, alturaMax = h0 + vy*vy/(2*g);
  const impacto = Math.hypot(vx, vy - g*tempo);
  $("n-alcance").innerHTML = fmt(alcance)+" <span>m</span>";
  $("n-altura").innerHTML = fmt(alturaMax)+" <span>m</span>";
  $("n-tempo").innerHTML = fmt(tempo,2)+" <span>s</span>";
  $("n-impacto").innerHTML = fmt(impacto)+" <span>m/s</span>";
  $("n-energia").innerHTML = fmt(m*v0*v0/2,0)+" <span>J</span>";
  $("n-vx").innerHTML = fmt(vx)+" <span>m/s</span>";
  desenhar(vx, vy, h0, tempo, alcance, alturaMax);
}
function desenhar(vx, vy, h0, tempo, alcance, alturaMax){
  const W=900,H=380,ML=56,MR=26,MT=26,MB=42, larg=W-ML-MR, alt=H-MT-MB;
  const maxX=Math.max(alcance*1.08,10), maxY=Math.max(alturaMax*1.25,5);
  const px=(x)=>ML+(x/maxX)*larg, py=(y)=>MT+alt-(y/maxY)*alt;
  let s="";
  for(let i=0;i<=4;i++){const y=maxY*i/4;
    s+='<line x1="'+ML+'" y1="'+py(y)+'" x2="'+(W-MR)+'" y2="'+py(y)+'" stroke="rgba(125,211,252,.14)"/>';
    s+='<text x="'+(ML-8)+'" y="'+(py(y)+4)+'" fill="#8fb8dd" font-size="12" text-anchor="end">'+fmt(y,0)+' m</text>';
    const x=maxX*i/4;
    s+='<text x="'+px(x)+'" y="'+(H-MB+20)+'" fill="#8fb8dd" font-size="12" text-anchor="middle">'+fmt(x,0)+' m</text>';}
  s+='<line x1="'+ML+'" y1="'+py(0)+'" x2="'+(W-MR)+'" y2="'+py(0)+'" stroke="#38bdf8" stroke-width="2"/>';
  let pontos="";
  for(let i=0;i<=48;i++){const t=tempo*i/48;
    pontos+=px(vx*t).toFixed(1)+","+py(Math.max(0,h0+vy*t-g*t*t/2)).toFixed(1)+" ";}
  s+='<polyline points="'+pontos+'" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" style="filter:drop-shadow(0 0 6px rgba(56,189,248,.8))"/>';
  const tTopo=vy/g, xTopo=vx*tTopo;
  s+='<circle cx="'+px(xTopo)+'" cy="'+py(alturaMax)+'" r="6" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>';
  s+='<circle cx="'+px(alcance)+'" cy="'+py(0)+'" r="6" fill="#0ea5e9"/>';
  s+='<circle cx="'+px(0)+'" cy="'+py(h0)+'" r="6" fill="#f0f9ff"/>';
  $("ceu").innerHTML=s;
}
["v","a","h","m"].forEach((id)=>$(id).addEventListener("input",simular));
document.querySelectorAll(".pilula").forEach((b)=>b.addEventListener("click",()=>{
  document.querySelectorAll(".pilula").forEach((x)=>x.classList.remove("ativa"));
  b.classList.add("ativa");
  const modo=b.dataset.modo;
  if(modo==="queda"){$("a").value=0;$("h").value=45;$("v").value=2;
    $("titulo-heroi").textContent="Soltar e cair";
    $("desc-heroi").textContent="Ângulo zero e altura de saída: é a queda livre disfarçada de lançamento.";}
  else if(modo==="energia"){$("v").value=40;$("a").value=45;$("h").value=0;
    $("titulo-heroi").textContent="Energia vira altura";
    $("desc-heroi").textContent="No topo, a energia cinética vertical virou energia potencial: m·g·h.";}
  else{$("v").value=22;$("a").value=38;$("h").value=0;
    $("titulo-heroi").textContent="A trajetória do chute";
    $("desc-heroi").textContent="Arraste os controles e veja a parábola mudar. Modelo ideal, sem resistência do ar.";}
  simular();
}));
const tq=Math.sqrt(2*45/g);
$("queda-tempo").textContent=fmt(tq,2)+" s";
$("queda-vel").textContent=fmt(g*tq*3.6,0)+" km/h";
simular();
</script>
</body>
</html>
`;
}
