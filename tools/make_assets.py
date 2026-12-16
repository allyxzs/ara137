#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 137 com PIL,
refletindo a UI azul-noite de vidro com neon azul-céu."""
import math
import os
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(RAIZ, "assets")
os.makedirs(ASSETS, exist_ok=True)

def fonte(tamanho, negrito=False):
    candidatos = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidatos:
        if os.path.exists(c):
            return ImageFont.truetype(c, tamanho)
    return ImageFont.load_default()

FUNDO = (4, 16, 31)
CEU = (56, 189, 248)
CEU2 = (14, 165, 233)
TEXTO = (234, 246, 255)
MUTED = (143, 184, 221)
VIDRO = (10, 37, 71)
BORDA = (38, 92, 140)

def fundo_gradiente(w, h):
    img = Image.new("RGB", (w, h), FUNDO)
    d = ImageDraw.Draw(img, "RGBA")
    for i in range(h):
        t = i / h
        d.line([(0, i), (w, i)], fill=(int(3 + 8 * t), int(13 + 22 * t), int(26 + 30 * t)))
    d.ellipse([w - 420, -260, w + 180, 300], fill=(14, 165, 233, 46))
    d.ellipse([-260, h - 240, 320, h + 220], fill=(56, 189, 248, 30))
    return img

def trajetoria(d, caixa, v0, angulo, h0=0.0, progresso=1.0):
    g = 9.80665
    rad = math.radians(angulo)
    vx, vy = v0 * math.cos(rad), v0 * math.sin(rad)
    tempo = (vy + math.sqrt(vy * vy + 2 * g * h0)) / g
    alcance, altura_max = vx * tempo, h0 + vy * vy / (2 * g)
    x0, y0, x1, y1 = caixa
    max_x, max_y = max(alcance * 1.08, 10), max(altura_max * 1.3, 5)
    px = lambda x: x0 + (x / max_x) * (x1 - x0)
    py = lambda y: y1 - (y / max_y) * (y1 - y0)
    for i in range(5):
        yy = py(max_y * i / 4)
        d.line([(x0, yy), (x1, yy)], fill=(125, 211, 252, 36))
        d.text((x0 - 8, yy - 8), f"{max_y * i / 4:.0f} m", font=fonte(15), fill=MUTED, anchor="ra")
    d.line([(x0, py(0)), (x1, py(0))], fill=CEU, width=3)
    pontos = []
    passos = 60
    for i in range(int(passos * progresso) + 1):
        t = tempo * i / passos
        pontos.append((px(vx * t), py(max(0.0, h0 + vy * t - g * t * t / 2))))
    if len(pontos) > 1:
        d.line(pontos, fill=(56, 189, 248, 90), width=9, joint="curve")
        d.line(pontos, fill=CEU, width=4, joint="curve")
    bx, by = pontos[-1]
    d.ellipse([bx - 11, by - 11, bx + 11, by + 11], fill=(240, 249, 255), outline=CEU, width=4)
    return alcance, altura_max, tempo

def cartao(d, caixa, raio=22):
    d.rounded_rectangle(caixa, radius=raio, fill=VIDRO + (215,), outline=BORDA, width=2)

def desenhar_print():
    W, H = 1280, 800
    img = fundo_gradiente(W, H)
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle([48, 40, 116, 108], radius=18, fill=CEU2)
    d.text((82, 74), "137", font=fonte(26, True), fill=(2, 20, 31), anchor="mm")
    d.text((136, 48), "Física do Cotidiano", font=fonte(36, True), fill=TEXTO)
    d.text((138, 92), "movimento, energia e forças no mundo real · local e privado",
           font=fonte(19), fill=MUTED)
    for i, rotulo in enumerate(["Lançamento", "Queda livre", "Energia"]):
        x = 800 + i * 148
        ativo = i == 0
        d.rounded_rectangle([x, 52, x + 136, 96], radius=22,
                            fill=CEU if ativo else VIDRO, outline=BORDA, width=2)
        d.text((x + 68, 74), rotulo, font=fonte(17, ativo),
               fill=(2, 20, 31) if ativo else TEXTO, anchor="mm")
    cartao(d, [48, 136, 1232, 520], 26)
    d.text((80, 158), "A trajetória do chute", font=fonte(26, True), fill=TEXTO)
    d.text((80, 194), "Arraste os controles e veja a parábola mudar. Modelo ideal, sem resistência do ar.",
           font=fonte(18), fill=MUTED)
    trajetoria(d, [130, 250, 1180, 480], 22, 38)
    cartao(d, [48, 544, 640, 752])
    d.text((80, 566), "CONTROLES DO LANÇAMENTO", font=fonte(17, True), fill=(186, 230, 253))
    for i, (rotulo, valor, frac) in enumerate([
            ("Velocidade inicial", "22 m/s · 79 km/h", 0.36),
            ("Ângulo", "38°", 0.42), ("Altura de saída", "0 m", 0.0)]):
        y = 606 + i * 48
        d.text((80, y), rotulo, font=fonte(18), fill=MUTED)
        d.text((608, y), valor, font=fonte(18, True), fill=TEXTO, anchor="ra")
        d.rounded_rectangle([80, y + 26, 608, y + 34], radius=4, fill=(20, 60, 100))
        d.rounded_rectangle([80, y + 26, 80 + 528 * frac, y + 34], radius=4, fill=CEU)
        cx = 80 + 528 * frac
        d.ellipse([cx - 10, y + 20, cx + 10, y + 40], fill=TEXTO, outline=CEU, width=3)
    cartao(d, [664, 544, 1232, 752])
    d.text((696, 566), "O QUE ACONTECE", font=fonte(17, True), fill=(186, 230, 253))
    numeros = [("47,9 m", "alcance até pousar"), ("9,4 m", "altura máxima"),
               ("2,76 s", "tempo no ar"), ("22,0 m/s", "velocidade no pouso")]
    for i, (v, r) in enumerate(numeros):
        x = 696 + (i % 2) * 268
        y = 600 + (i // 2) * 78
        d.rounded_rectangle([x, y, x + 252, y + 68], radius=16, fill=(3, 13, 26, 160), outline=BORDA)
        d.text((x + 16, y + 8), v, font=fonte(30, True), fill=TEXTO)
        d.text((x + 16, y + 44), r, font=fonte(15), fill=MUTED)
    img.save(os.path.join(ASSETS, "print.png"))

def desenhar_gif():
    W, H = 960, 540
    quadros = []
    for f in range(30):
        t = f / 29
        img = fundo_gradiente(W, H)
        d = ImageDraw.Draw(img, "RGBA")
        d.text((44, 34), "ARA 137 · Física do Cotidiano", font=fonte(30, True), fill=TEXTO)
        angulo = 20 + 40 * t
        d.text((44, 76), f"lançamento a 22 m/s · ângulo {angulo:.0f}°", font=fonte(20), fill=MUTED)
        cartao(d, [36, 116, 924, 470], 24)
        alcance, altura_max, tempo = trajetoria(d, [110, 170, 880, 420], 22, angulo)
        d.text((44, 488), f"alcance {alcance:.1f} m   ·   altura máxima {altura_max:.1f} m   ·   {tempo:.2f} s no ar",
               font=fonte(22, True), fill=(186, 230, 253))
        quadros.append(img)
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=110, loop=0)

if __name__ == "__main__":
    desenhar_print()
    desenhar_gif()
    print("assets gerados: print.png, demo.gif")
