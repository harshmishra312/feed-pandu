"""Cuts the generated magenta sheets into transparent game sprites.

Run from the project root:
    uv run --with pillow --with numpy python art-source/cut_sprites.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

SOURCE = Path("art-source")
OUT = Path("public/images")
MAGENTA = np.array([255.0, 0.0, 255.0])


def remove_magenta(path):
    """Solves for transparency, so soft edges keep no pink fringe."""
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(float)
    spill = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    alpha = 1 - np.clip(spill / 255, 0, 1)
    alpha = np.clip((alpha - 0.12) / 0.8, 0, 1)
    safe = np.maximum(alpha, 0.01)[..., None]
    colour = np.clip((rgb - (1 - alpha[..., None]) * MAGENTA) / safe, 0, 255)
    return np.dstack([colour, alpha * 255]).astype(np.uint8)


def runs(mask, min_length):
    """Start and end of each stretch of True values."""
    edges = np.flatnonzero(np.diff(np.concatenate([[0], mask.astype(int), [0]])))
    return [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b - a >= min_length]


def cut(path, expected):
    """Splits a row of objects, dropping small marks above or below them."""
    sheet = remove_magenta(path)
    solid = sheet[..., 3] > 128
    pieces = []
    for left, right in runs(solid.sum(axis=0) > 2, sheet.shape[1] // 40):
        rows = runs(solid[:, left:right].any(axis=1), 5)
        top, bottom = max(rows, key=lambda r: r[1] - r[0])
        piece = sheet[top:bottom, left:right]
        columns = np.flatnonzero((piece[..., 3] > 128).any(axis=0))
        pieces.append(piece[:, columns[0]:columns[-1] + 1])
    pieces = [p for p in pieces if p.shape[0] > sheet.shape[0] * 0.2]
    if len(pieces) != expected:
        raise SystemExit(f"{path}: expected {expected} objects, found {len(pieces)}")
    return pieces


def save(piece, name, height):
    image = Image.fromarray(piece, "RGBA")
    image = image.resize((round(image.width * height / image.height), height), Image.LANCZOS)
    image.save(OUT / f"{name}.webp", quality=88, method=6)
    print(name, image.size)


OUT.mkdir(parents=True, exist_ok=True)


def save_set(pieces, names, scale, anchor):
    """Puts every piece on one canvas size, so swapping them never jumps."""
    height = max(p.shape[0] for p in pieces)
    centres = [anchor(p) for p in pieces]
    half = max(max(c, p.shape[1] - c) for p, c in zip(pieces, centres)) + 2
    for p, c, name in zip(pieces, centres, names):
        canvas = np.zeros((height, half * 2, 4), np.uint8)
        canvas[height - p.shape[0]:, half - c:half - c + p.shape[1]] = p
        save(canvas, name, scale)


def middle(piece, rows):
    columns = np.flatnonzero((piece[rows, :, 3] > 128).any(axis=0))
    return (columns[0] + columns[-1]) // 2


def feet(piece):
    return middle(piece, slice(-(piece.shape[0] // 5), None))


def head(piece):
    return middle(piece, slice(0, piece.shape[0] // 3))


# Sitting poses line up on the feet. Walking feet move, so those use the head.
save_set(cut(SOURCE / "pandu-sheet.png", 4), ["pandu-idle", "pandu-ask", "pandu-chew", "pandu-cheer"], 620, feet)
save_set(cut(SOURCE / "walk-sheet.png", 4), [f"pandu-walk{i}" for i in range(1, 5)], 700, head)

banana, hand = cut(SOURCE / "props-sheet.png", 2)
save(banana, "banana", 220)
save(hand, "hand", 240)

# Browser tab icon: Pandu's face from the first sitting pose.
idle = Image.open(OUT / "pandu-idle.webp").convert("RGBA")
head_area = idle.crop((0, 0, idle.width, 330))
face = head_area.crop(head_area.getbbox())
icon = Image.new("RGBA", (max(face.size),) * 2)
icon.paste(face, ((icon.width - face.width) // 2, (icon.height - face.height) // 2))
icon.resize((64, 64), Image.LANCZOS).save("public/favicon.png", optimize=True)
