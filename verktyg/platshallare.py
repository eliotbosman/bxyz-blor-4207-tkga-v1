#!/usr/bin/env python3
# BXYZ:..:eliot@bosmanxyz.xyz:..:.www.bosmanxyz.xyz
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROT = Path(__file__).resolve().parent.parent
MODELLER = sorted((ROT / 'assets' / 'modeller').glob('*.glb'))
TEXTURER = [Image.open(ROT / 'assets' / 'texturer' / f'{namn}.jpg').convert('L') for namn in ('sten', 'fiber', 'cell')]
LJUS = np.array([-0.45, 0.7, 0.55])


def las_trianglar(fil):
    data = fil.read_bytes()
    langd = struct.unpack_from('<I', data, 12)[0]
    gltf = json.loads(data[20:20 + langd])
    bas = 28 + langd
    primitiv = gltf['meshes'][0]['primitives'][0]

    def las(nr, typ, bredd):
        a = gltf['accessors'][nr]
        vy = gltf['bufferViews'][a['bufferView']]
        start = bas + vy.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(data, typ, a['count'] * bredd, start).reshape(-1, bredd)

    punkter = las(primitiv['attributes']['POSITION'], '<f4', 3)
    return punkter[las(primitiv['indices'], '<u2', 1).reshape(-1, 3)]


def vrid(a, b):
    ca, sa, cb, sb = np.cos(a), np.sin(a), np.cos(b), np.sin(b)
    return np.array([[1, 0, 0], [0, cb, -sb], [0, sb, cb]]) @ np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]])


def ytskikt(textur, storlek):
    sida = max(storlek)
    return np.asarray(textur.resize((sida, sida)).crop((0, 0, *storlek)), dtype=np.float32) / 255


def rita(storlek, nr):
    slump = np.random.default_rng(nr)
    bredd, hojd = storlek
    horisont = int(hojd * slump.uniform(0.55, 0.75))
    ljus = Image.new('L', storlek, int(slump.uniform(190, 225)))
    penna = ImageDraw.Draw(ljus)
    penna.rectangle((0, horisont, bredd, hojd), fill=int(slump.uniform(130, 165)))
    antal = int(slump.integers(1, 4))
    for i in range(antal):
        former = las_trianglar(MODELLER[(nr * 5 + i * 7) % len(MODELLER)]) @ vrid(*slump.uniform((0, 0.2), (6.28, 0.6))).T
        skala = min(storlek) * slump.uniform(0.45, 0.8) / antal ** 0.5
        mitt = np.array([bredd * (i + 0.5 + slump.uniform(-0.15, 0.15)) / antal, horisont])
        skugga = Image.new('L', storlek, 0)
        ImageDraw.Draw(skugga).ellipse((*(mitt + skala * np.array([-0.5, 0.25])), *(mitt + skala * np.array([0.7, 0.5]))), fill=110)
        ljus.paste(40, mask=skugga.filter(ImageFilter.GaussianBlur(skala / 16)))
        for triangel in former[np.argsort(former[:, :, 2].mean(1))]:
            normal = np.cross(triangel[1] - triangel[0], triangel[2] - triangel[0])
            if normal[2] <= 0:
                continue
            ton = 45 + 175 * max(0, normal @ LJUS / np.linalg.norm(normal) / np.linalg.norm(LJUS))
            penna.polygon([tuple(mitt + skala * p[:2] * (1, -1)) for p in triangel], fill=int(ton))
    textur = ytskikt(TEXTURER[nr % len(TEXTURER)], storlek)
    ton = np.asarray(ljus, dtype=np.float32) * (0.75 + 0.5 * (textur - textur.mean()) + 0.2)
    return Image.fromarray(np.clip(ton, 0, 255).astype(np.uint8)).convert('RGB')


mal = Path(sys.argv[1]).resolve()
if mal == ROT / 'assets' / 'bilder':
    sys.exit('platshallare.py: skriver inte över originalen')
for nr, fil in enumerate(sorted(mal.glob('*.jpg'))):
    with Image.open(fil) as bild:
        storlek = bild.size
    rita(storlek, nr).save(fil, quality=80, optimize=True)
