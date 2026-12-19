"""Genera la hoja imprimible «Calor en casa» (una página A4) para el artículo
/salud-perros-mayores/refrescar-perro-mayor-calor.

Uso (desde la raíz del repo):
    python3 scripts/generar-hoja-calor-casa.py

Necesita reportlab y las fuentes Carlito y Caladea (paquete fonts-crosextra).
Las fuentes se incrustan como TrueType: compruébalo con `pdffonts`.
La cabecera X-Robots-Tag: noindex del PDF vive en public/_headers.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import Color, HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

ROOT = os.environ.get("HOJA_ROOT", os.getcwd())
OUTPUT = os.path.join(ROOT, "public/descargas/calor-casa-perro-mayor.pdf")
FONT_DIR = "/usr/share/fonts/truetype/crosextra"
ARTICLE_URL = "cuidatuperroviejo.com/salud-perros-mayores/refrescar-perro-mayor-calor"
VERSION = "Versión de diciembre de 2026"

for name, file in [("Carlito", "Carlito-Regular.ttf"), ("Carlito-Bold", "Carlito-Bold.ttf"),
                   ("Caladea-Bold", "Caladea-Bold.ttf")]:
    pdfmetrics.registerFont(TTFont(name, os.path.join(FONT_DIR, file)))
pdfmetrics.registerFontFamily("Carlito", normal="Carlito", bold="Carlito-Bold",
                              italic="Carlito", boldItalic="Carlito-Bold")

INK = HexColor("#294b3d")
MUTED = HexColor("#5a6b62")
PAPER = HexColor("#fffdf6")
LINE = HexColor("#bccbb7")
LEVELS = [
    ("Leve", HexColor("#b08c14"), 1.2,
     "Decaído o rígido, jadeo intenso o le cuesta respirar, pero responde.",
     "Enfríalo ya y llama al veterinario."),
    ("Moderado", HexColor("#c86e1e"), 1.6,
     "Vómitos o diarrea sin sangre, mucha baba, se desploma a ratos o tiene una convulsión.",
     "Enfríalo y sal hacia el veterinario."),
    ("Grave", HexColor("#aa281e"), 2.4,
     "Se tambalea, dos o más convulsiones, no responde o sangra.",
     "Es una emergencia: enfríalo en el camino."),
]
STEPS = [
    "<b>Sombra y aire:</b> llévalo al lugar más fresco, con ventilador o corriente. En el carro, ventanas abiertas, sin aire acondicionado helado.",
    "<b>Piel húmeda:</b> moja la panza y la cara interna de los muslos con agua a temperatura ambiente. Nunca hielo ni agua helada.",
    "<b>No lo tapes</b> con una toalla mojada: el aire tiene que llegarle a la piel.",
    "<b>Si está desorientado,</b> no lo metas en una tina ni en una piscina.",
    "<b>Agua para beber</b> a mano, sin hielo, pero no lo obligues a beber.",
]
PREVENT = [
    "Agua en más de un lugar, a la sombra.",
    "Salidas cortas, en las horas frescas.",
    "Pon la mano en el suelo: si no aguantas 5 segundos, quema.",
]

W, H = A4
ML, MR, MT, MB = 15 * mm, 15 * mm, 14 * mm, 12 * mm
CW = W - ML - MR

body = ParagraphStyle("body", fontName="Carlito", fontSize=13, leading=16.5, textColor=INK)
small = ParagraphStyle("small", parent=body, fontSize=10, leading=12.5, textColor=MUTED)


def para(c, text, style, x, y_top, width):
    p = Paragraph(text, style)
    _, h = p.wrap(width, 1000)
    p.drawOn(c, x, y_top - h)
    return h


def paw(c, x, y, s, color):
    c.setFillColor(color)
    c.ellipse(x - 0.45 * s, y - 0.55 * s, x + 0.45 * s, y - 0.05 * s, stroke=0, fill=1)
    for dx, dy in [(-0.55, 0.15), (-0.2, 0.45), (0.2, 0.45), (0.55, 0.15)]:
        c.circle(x + dx * s, y + dy * s, 0.17 * s, stroke=0, fill=1)


def main():
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    c = canvas.Canvas(OUTPUT, pagesize=A4, initialFontName="Carlito", initialFontSize=11)
    c.setTitle("Calor en casa: señales y qué hacer")
    c.setAuthor("Gonzalo de Costa Rica · Cuida tu Perro Viejo")
    c.setSubject("Hoja imprimible para perros mayores con calor")
    c.setFillColor(PAPER)
    c.rect(0, 0, W, H, stroke=0, fill=1)

    y = H - MT
    paw(c, ML + 3 * mm, y - 2.2 * mm, 4 * mm, INK)
    c.setFont("Carlito-Bold", 10)
    c.setFillColor(MUTED)
    c.drawString(ML + 8 * mm, y - 3.5 * mm, "CUIDA TU PERRO VIEJO · HOJA PARA LA REFRI")
    y -= 13 * mm
    c.setFont("Caladea-Bold", 26)
    c.setFillColor(INK)
    c.drawString(ML, y, "Calor en casa: señales y qué hacer")
    y -= 7 * mm
    c.setFont("Carlito", 12.5)
    c.drawString(ML, y, "Para perros mayores o con sobrepeso, que sufren más el calor.")
    y -= 8 * mm

    c.setFont("Caladea-Bold", 15)
    c.drawString(ML, y, "Las señales, de menos a más")
    y -= 3 * mm
    for name, color, lw, sees, does in LEVELS:
        top = y
        tmp = Paragraph(sees, body)
        _, h1 = tmp.wrap(CW - 38 * mm, 1000)
        box_h = h1 + 17 * mm
        c.setStrokeColor(color)
        c.setLineWidth(lw)
        c.setFillColor(HexColor("#ffffff"))
        c.roundRect(ML, top - box_h, CW, box_h, 3 * mm, stroke=1, fill=1)
        c.setFillColor(color)
        c.setFont("Caladea-Bold", 14)
        c.drawString(ML + 5 * mm, top - 7 * mm, name)
        para(c, sees, body, ML + 32 * mm, top - 3.5 * mm, CW - 38 * mm)
        para(c, f"<b>Qué haces:</b> {does}", body, ML + 32 * mm, top - 6 * mm - h1, CW - 38 * mm)
        y = top - box_h - 2.5 * mm
    y -= para(c, "Aunque parezca que se recupera, que lo vea un veterinario.",
              ParagraphStyle("note", parent=body, fontName="Carlito-Bold"), ML, y, CW)
    y -= 7 * mm

    c.setFont("Caladea-Bold", 15)
    c.setFillColor(INK)
    c.drawString(ML, y, "Mientras llegas al veterinario")
    y -= 3 * mm
    for i, step in enumerate(STEPS, 1):
        c.setFont("Carlito-Bold", 13)
        c.drawString(ML + 1 * mm, y - 13, f"{i}.")
        y -= para(c, step, body, ML + 7 * mm, y, CW - 7 * mm) + 3 * mm
    y -= 4 * mm

    box_w = (CW - 6 * mm) / 2
    box_h = 58 * mm
    c.setStrokeColor(INK)
    c.setLineWidth(1.4)
    c.setFillColor(HexColor("#ffffff"))
    c.roundRect(ML, y - box_h, box_w, box_h, 3 * mm, stroke=1, fill=1)
    c.setFillColor(INK)
    c.setFont("Caladea-Bold", 13.5)
    c.drawString(ML + 5 * mm, y - 8 * mm, "Mi veterinaria de 24 horas")
    c.setFont("Carlito", 12.5)
    c.setStrokeColor(LINE)
    c.setLineWidth(0.8)
    for j, label in enumerate(["Nombre", "Teléfono", "Dirección"]):
        ly = y - 19 * mm - j * 10.5 * mm
        c.drawString(ML + 5 * mm, ly, label)
        c.line(ML + 24 * mm, ly - 1, ML + box_w - 5 * mm, ly - 1)
    para(c, "Anótala hoy, no el día del susto. Llama antes de salir.",
         small, ML + 5 * mm, y - 46 * mm, box_w - 10 * mm)

    x2 = ML + box_w + 6 * mm
    c.setStrokeColor(LINE)
    c.setFillColor(HexColor("#f3f6ef"))
    c.roundRect(x2, y - box_h, box_w, box_h, 3 * mm, stroke=1, fill=1)
    c.setFillColor(INK)
    c.setFont("Caladea-Bold", 13.5)
    c.drawString(x2 + 5 * mm, y - 8 * mm, "Para que no llegue a pasar")
    yy = y - 13 * mm
    for item in PREVENT:
        yy -= para(c, f"• {item}", body, x2 + 5 * mm, yy, box_w - 10 * mm) + 2.5 * mm

    foot = (f"Señales según la escala de gravedad de Hall et al. (2021); enfriamiento según Hall et al. (2023). "
            f"Orienta, no reemplaza a tu veterinario. {VERSION} · {ARTICLE_URL}")
    para(c, foot, small, ML, MB + 10 * mm, CW)
    c.showPage()
    c.save()
    print(OUTPUT)


if __name__ == "__main__":
    main()
