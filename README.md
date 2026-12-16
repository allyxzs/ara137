<p align="center"><img src="assets/demo.gif" alt="ARA 137 em ação: a trajetória do projétil muda com o ângulo de lançamento" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo do ARA 137" width="96"></p>

# ARA 137 · Física do Cotidiano

**Movimento, energia e forças no mundo real — sem decoreba, com a parábola na tela.**

Um agente local e privado da família ARA (Fundamentos & Aprendizado) que
transforma as fórmulas da mecânica clássica em coisas que você já viu:
o chute que fica 2,76 s no ar, a pedra que cai do penhasco a 107 km/h,
o guarda-roupa que o atrito segura e o carro que precisa de 16 m para
parar a 50 km/h. Arraste os sliders de velocidade, ângulo, altura e
massa e veja a trajetória redesenhar ao vivo.

## O que ele faz

- **Lançamento de projéteis** — alcance, altura máxima, tempo de voo,
  velocidade de impacto, energias e a trajetória ponto a ponto.
- **Queda livre** — tempo de queda e velocidade final para qualquer altura.
- **Energia** — cinética (½·m·v²) e potencial gravitacional (m·g·h),
  com a conservação aparecendo no topo do voo.
- **Forças** — força resultante (F = m·a), peso e atrito máximo (μ·m·g).
- **Cotidiano** — velocidade média, distância de frenagem e conversão
  m/s ↔ km/h.

> **Modelo honesto:** é a mecânica ideal da sala de aula, sem resistência
> do ar e com g = 9,80665 m/s². No mundo real o ar freia um pouco cada
> voo — o agente diz isso na tela, não esconde.

## Demonstração

Saída real de `./bin/ara137 demo` (determinística, offline, dados fixos):

```text
ARA 137 · Física do Cotidiano — demonstração (offline, dados fixos)
Data de referência: 2026-12-16

• Um chute a 22 m/s (79 km/h) a 38° fica 2,76 s no ar, sobe 9,4 m e pousa a 47,9 m — sem contar o ar, que na prática encurta um pouco.
• Uma pedra solta de 45 m leva 3,03 s para cair e chega a 107 km/h.
• Para acelerar um guarda-roupa de 60 kg a 0,5 m/s² bastam 30 N de força resultante — mas vencer o atrito parado pode pedir até 235 N.
• A 50 km/h, freando forte (6 m/s²), o carro ainda anda 16,1 m até parar. Dobrar a velocidade quadruplica essa distância.

Modelo ideal: sem resistência do ar, gravidade da Terra (9,80665 m/s²).
```

<p align="center"><img src="assets/print.png" alt="Painel azul-noite do ARA 137 com a trajetória do chute e os controles" width="860"></p>

<p align="center"><img src="assets/grafico.svg" alt="Gráfico da trajetória gerado pelo próprio código" width="760"></p>

## Como rodar

Requer Node.js 22 ou mais novo (type stripping nativo). Zero dependências.

```bash
./bin/ara137 demo                            # demonstração offline
./bin/ara137 simular exemplo/lancamento.json # simula um lançamento do arquivo
./bin/ara137 grafico > assets/grafico.svg    # regenera o gráfico
./bin/ara137 serve                           # painel em http://127.0.0.1:1370
./bin/ara137 --version
```

O arquivo de exemplo é um JSON simples:

```json
{"velocidadeInicial": 22, "anguloGraus": 38, "alturaInicial": 0, "massaKg": 0.43}
```

`alturaInicial`, `massaKg` e `gravidade` são opcionais — troque a
gravidade para 1,62 e o mesmo chute vira um chute na Lua.

## API local

Com o servidor no ar (só em `127.0.0.1:1370`):

| Rota | O que devolve |
|---|---|
| `GET /` | o painel com sliders e trajetória |
| `GET /api/health` | `{"ok":true,"agente":"ara137","porta":1370}` |
| `GET /api/demo` | os quatro cenários da demonstração em JSON |
| `POST /api/simular` | lançamento completo a partir de `{velocidadeInicial, anguloGraus, ...}` |
| `POST /api/queda` | queda livre a partir de `{altura}` |

## Testes

```bash
make test    # node --test tests/*.test.ts
make check   # testes + gráfico byte a byte + demo + exemplo
```

Os testes cobrem o núcleo (45° maximiza o alcance, ângulos
complementares empatam, energia se conserva, frenagem quadruplica com
o dobro da velocidade), a demo/gráfico determinísticos e o servidor
(health, página, demo, POST e erros).

## Privacidade

Roda 100% na sua máquina: servidor só em `127.0.0.1`, sem rede externa,
sem CDN, sem telemetria e sem dependências. Nada do que você simula sai
do seu computador.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
