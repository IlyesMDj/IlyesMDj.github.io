"""Icônes du bureau, 32 x 32 pixels, dans public/art. Lancer : uv run --no-project --with pillow python tools/icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

K, W, C, G, H = "#00001e", "#ffffff", "#f3f3f3", "#cfcfcf", "#8e8e8e"  # encre, blanc, papier, gris clair, gris foncé
L, D = "#c0c0ff", "#2a2ab4"  # lavande et indigo : suivent la couleur choisie par le visiteur
OUT = Path(__file__).parent.parent / "public/art"


def icon(name, draw):
    im = Image.new("RGBA", (32, 32))
    d = ImageDraw.Draw(im)
    draw(d, im)
    # Un liseré blanc détache le dessin de n'importe quel fond.
    edge = Image.new("RGBA", im.size, W)
    edge.putalpha(im.getchannel("A").filter(ImageFilter.MaxFilter(3)))
    edge.alpha_composite(im)
    edge.save(OUT / f"icon-{name}.png", optimize=True)


def dots(d, color, points):
    d.point(points, fill=color)


def profile(d, im):  # smiley au casque
    d.arc((4, 1, 27, 26), 180, 360, fill=D, width=3)
    d.ellipse((6, 5, 25, 27), fill=C, outline=K)
    d.arc((7, 6, 24, 26), 20, 100, fill=G)
    d.rectangle((12, 11, 13, 15), fill=K); d.rectangle((18, 11, 19, 15), fill=K)
    d.arc((10, 12, 21, 23), 15, 165, fill=K, width=2)
    for x in (2, 24):
        d.rounded_rectangle((x, 11, x + 5, 21), 2, fill=L, outline=D)
    dots(d, W, [(4, 13), (4, 14), (26, 13), (26, 14)])


def projects(d, im):  # CD
    d.ellipse((1, 1, 30, 30), fill=G, outline=K)
    for a, c in ((200, H), (235, C), (20, H), (55, C), (285, L), (105, L)):
        d.pieslice((2, 2, 29, 29), a, a + 32, fill=c)
    for y in range(2, 30):
        for x in range(2, 30):
            if (x + y) % 2 and im.getpixel((x, y))[:3] == (142, 142, 142):
                im.putpixel((x, y), (207, 207, 207, 255))
    d.ellipse((1, 1, 30, 30), outline=K)
    d.ellipse((11, 11, 20, 20), fill=G, outline=H)
    d.ellipse((13, 13, 18, 18), fill=W, outline=K)


def board(d, x0=3, x1=28, body=G, line=K):
    d.rounded_rectangle((x0, 4, x1, 30), 2, fill=body, outline=line)
    d.rectangle((x0 + 3, 7, x1 - 3, 27), fill=C, outline=line)
    mid = (x0 + x1) // 2
    d.rectangle((mid - 4, 3, mid + 5, 7), fill=body, outline=line)
    d.rectangle((mid - 1, 1, mid + 2, 3), fill=body, outline=line)


def check(d, x, y):
    d.line((x, y + 2, x + 2, y + 4, x + 6, y), fill=K, width=2)


def jobs(d, im):  # porte-bloc coché
    board(d)
    for y in (11, 19):
        check(d, 9, y)
        d.line((18, y + 3, 22, y + 3), fill=H)


def skills(d, im):  # étoile
    p = [(15, 1), (16, 1), (20, 10), (30, 11), (30, 13), (23, 19), (25, 29), (23, 30), (15.5, 25), (8, 30), (6, 29), (8, 19), (1, 13), (1, 11), (11, 10)]
    d.polygon(p, fill=C, outline=K)
    d.polygon([(24, 19), (25, 28), (22, 28), (17, 25), (21, 23)], fill=L)
    d.line((12, 13, 12, 16), fill=K); dots(d, K, [(13, 11), (13, 12)])
    d.polygon(p, outline=K)


def events(d, im):  # appareil photo
    d.polygon([(9, 8), (12, 3), (20, 3), (23, 8)], fill=H, outline=K)
    d.rounded_rectangle((1, 7, 30, 27), 2, fill=H, outline=K)
    d.line((3, 8, 28, 8), fill=G); d.rectangle((13, 5, 18, 6), fill=W)
    d.rectangle((2, 23, 29, 26), fill="#5c5c5c")
    d.ellipse((7, 8, 24, 25), fill=C, outline=K); d.ellipse((10, 11, 21, 22), fill=K)
    d.ellipse((12, 13, 19, 20), fill=D); d.rectangle((13, 14, 15, 15), fill=W)
    d.rectangle((25, 10, 27, 11), fill=W)


def studies(d, im):  # sablier
    d.polygon([(6, 5), (25, 5), (25, 9), (18, 15), (18, 17), (25, 23), (25, 27), (6, 27), (6, 23), (13, 17), (13, 15), (6, 9)], fill=C, outline=K)
    d.polygon([(10, 10), (21, 10), (16, 14), (15, 14)], fill=L)
    d.polygon([(8, 26), (23, 26), (23, 24), (16, 19), (15, 19), (8, 24)], fill=L)
    d.line((15, 14, 15, 20), fill=D); d.line((8, 6, 8, 8), fill=W)
    for y in (1, 27):
        d.rounded_rectangle((3, y, 28, y + 4), 1, fill=G, outline=K); d.line((5, y + 1, 26, y + 1), fill=W)


def contact(d, im):  # bulle
    d.polygon([(8, 21), (8, 30), (17, 21)], fill=C, outline=K)
    d.rounded_rectangle((1, 3, 30, 22), 5, fill=C, outline=K)
    d.line((9, 22, 15, 22), fill=C)
    d.line((5, 20, 26, 20), fill=G)
    for x in (8, 14, 20):
        d.rectangle((x, 11, x + 3, 14), fill=D)


def cv(d, im):  # liste et loupe
    board(d, 1, 23, L, D)
    for y in (11, 17, 23):
        d.rectangle((6, y - 1, 8, y + 1), outline=D); d.line((11, y, 17, y), fill=D)
    d.line((24, 24, 30, 30), fill=D, width=4)
    d.ellipse((13, 13, 26, 26), fill=W, outline=D); d.ellipse((14, 14, 25, 25), outline=L)
    d.line((17, 18, 19, 16), fill=L)


def custom(d, im):  # palette et pinceau
    d.ellipse((1, 6, 27, 29), fill=C, outline=K)
    d.ellipse((13, 21, 19, 26), fill=W, outline=K)
    for x, y, c in ((5, 14, D), (9, 9, H), (16, 8, L), (6, 20, K)):
        d.rectangle((x, y, x + 3, y + 3), fill=c)
    d.line((29, 2, 20, 15), fill=K, width=4); d.line((29, 2, 21, 14), fill=G, width=2)
    d.polygon([(21, 13), (17, 17), (16, 21), (20, 19), (23, 15)], fill=D, outline=K)


def game(d, im):  # petit monstre cyclope
    for a, b in (((9, 9), (5, 3)), ((22, 9), (26, 3))):
        d.line((*a, *b), fill=D, width=2); d.ellipse((b[0] - 2, b[1] - 2, b[0] + 2, b[1] + 2), fill=L, outline=D)
    d.rounded_rectangle((5, 7, 26, 25), 6, fill=L, outline=D)
    for x in (1, 25):
        d.rounded_rectangle((x, 14, x + 5, 22), 2, fill=L, outline=D)
    d.ellipse((10, 9, 21, 18), fill=W, outline=D); d.rectangle((15, 12, 17, 15), fill=K)
    d.rectangle((10, 20, 21, 22), fill=D)
    for x in (11, 15, 19):
        d.rectangle((x, 20, x + 1, 20), fill=W)
    for x in (8, 18):
        d.rounded_rectangle((x, 24, x + 5, 29), 1, fill=L, outline=D)
    d.line((8, 10, 8, 13), fill=W)


def music(d, im):  # baladeur
    d.rounded_rectangle((5, 1, 26, 30), 2, fill=G, outline=K)
    d.line((7, 3, 7, 28), fill=W)
    d.rectangle((8, 4, 23, 13), fill=C, outline=K)
    d.line((15, 6, 15, 10), fill=D); d.line((15, 6, 18, 6), fill=D); d.rectangle((13, 10, 15, 11), fill=D); d.line((18, 6, 18, 8), fill=D)
    d.ellipse((9, 15, 22, 28), fill=L, outline=K); d.ellipse((13, 19, 18, 24), fill=W, outline=K)
    dots(d, D, [(15, 17), (16, 17), (15, 26), (16, 26), (11, 21), (20, 21)])


def dino(d, im):  # dinosaure à crête
    d.polygon([(1, 14), (4, 19), (9, 19), (14, 13), (14, 3), (17, 1), (28, 1), (30, 4), (30, 9), (22, 10), (22, 12), (27, 12), (27, 14), (21, 14), (21, 17), (25, 17), (25, 20), (21, 20), (20, 24), (20, 30), (23, 30), (16, 30), (16, 26), (11, 26), (11, 30), (14, 30), (7, 30), (7, 25), (2, 21)], fill=K)
    d.rectangle((19, 4, 21, 6), fill=W); d.point((21, 5), fill=K)
    for i in range(6):
        d.rectangle((12, 3 + i * 2, 13, 4 + i * 2), fill=L if i % 2 else D)
    for y in range(12, 24):
        for x in range(2, 18):
            if (x + y) % 2 and y - 12 > (17 - x) * 0.2 and im.getpixel((x, y))[3] and x + y < 34 and y < 23:
                im.putpixel((x, y), (142, 142, 142, 255))


for f in (profile, projects, jobs, skills, events, studies, contact, cv, custom, game, music, dino):
    icon(f.__name__, f)
