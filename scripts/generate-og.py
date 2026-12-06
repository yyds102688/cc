#!/usr/bin/env python3
"""生成品牌占位图：og-default.png / apple-touch-icon.png。

仅依赖 Pillow；中文字体使用 macOS 自带 STHeiti。
运行：python3 scripts/generate-og.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

NAVY_950 = (5, 22, 50)
NAVY_900 = (7, 30, 69)
NAVY_800 = (11, 61, 145)
BLUE_500 = (59, 168, 224)
BLUE_300 = (143, 211, 244)
WHITE = (255, 255, 255)

FONT_CN = "/System/Library/Fonts/STHeiti Medium.ttc"
FONT_CN_LIGHT = "/System/Library/Fonts/STHeiti Light.ttc"


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size=size, index=0)


def gradient(width: int, height: int, top: tuple[int, int, int], bottom: tuple[int, int, int]) -> Image.Image:
    image = Image.new("RGB", (width, height), top)
    draw = ImageDraw.Draw(image)
    for y in range(height):
        ratio = y / max(height - 1, 1)
        color = tuple(round(top[i] + (bottom[i] - top[i]) * ratio) for i in range(3))
        draw.line([(0, y), (width, y)], fill=color)
    return image


def glow(image: Image.Image, center: tuple[int, int], radius: int, color: tuple[int, int, int], opacity: int) -> None:
    layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    steps = 28
    for step in range(steps, 0, -1):
        current = radius * step // steps
        alpha = int(opacity * (1 - step / steps) ** 2)
        draw.ellipse(
            [
                center[0] - current,
                center[1] - current,
                center[0] + current,
                center[1] + current,
            ],
            fill=(*color, alpha),
        )
    image.alpha_composite(layer) if image.mode == "RGBA" else image.paste(
        Image.alpha_composite(image.convert("RGBA"), layer).convert("RGB"), (0, 0)
    )


def draw_grid(image: Image.Image, spacing: int = 60, alpha: int = 20) -> None:
    layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    for x in range(0, image.width, spacing):
        draw.line([(x, 0), (x, image.height)], fill=(255, 255, 255, alpha), width=1)
    for y in range(0, image.height, spacing):
        draw.line([(0, y), (image.width, y)], fill=(255, 255, 255, alpha), width=1)
    image.alpha_composite(layer) if image.mode == "RGBA" else image.paste(
        Image.alpha_composite(image.convert("RGBA"), layer).convert("RGB"), (0, 0)
    )


def draw_logo(draw: ImageDraw.ImageDraw, x: int, y: int, size: int) -> None:
    draw.rounded_rectangle(
        [x, y, x + size, y + size], radius=size // 4, fill=NAVY_800, outline=BLUE_500, width=2
    )
    cx = x + size // 2
    top = y + int(size * 0.2)
    bottom = y + int(size * 0.78)
    draw.polygon(
        [
            (cx, top),
            (cx + int(size * 0.26), y + int(size * 0.52)),
            (cx + int(size * 0.2), y + int(size * 0.68)),
            (cx + int(size * 0.09), bottom),
            (cx - int(size * 0.09), bottom),
            (cx - int(size * 0.2), y + int(size * 0.68)),
            (cx - int(size * 0.26), y + int(size * 0.52)),
        ],
        fill=WHITE,
    )
    draw.arc(
        [x + int(size * 0.16), y + int(size * 0.5), x + int(size * 0.84), y + int(size * 0.86)],
        start=20,
        end=160,
        fill=BLUE_300,
        width=3,
    )


def make_og() -> None:
    width, height = 1200, 630
    image = gradient(width, height, (5, 22, 50), (5, 16, 36)).convert("RGBA")
    glow(image, (980, 80), 360, BLUE_500, 150)
    glow(image, (720, 560), 300, (28, 143, 122), 80)
    draw_grid(image)

    draw = ImageDraw.Draw(image)
    draw_logo(draw, 72, 64, 64)

    draw.text((156, 70), "澜启流体", font=font(FONT_CN, 34), fill=WHITE)
    draw.text((156, 112), "LANQI FLUID", font=font(FONT_CN_LIGHT, 16), fill=(160, 196, 226))

    draw.text((72, 186), "让每一滴工业用水", font=font(FONT_CN, 54), fill=WHITE)
    draw.text((72, 254), "都被认真对待", font=font(FONT_CN, 54), fill=BLUE_300)

    draw.text(
        (74, 342),
        "工业水处理设备研发 · 制造 · 运维",
        font=font(FONT_CN_LIGHT, 24),
        fill=(206, 230, 246),
    )
    draw.text(
        (74, 382),
        "LQ-S 软水  /  LQ-RO 反渗透纯水  /  LQ-D 智能加药",
        font=font(FONT_CN_LIGHT, 19),
        fill=(137, 180, 214),
    )

    # 右侧抽象水处理系统
    draw.ellipse([846, 148, 1096, 398], outline=(59, 168, 224, 110), width=2)
    draw.ellipse([896, 198, 1046, 348], outline=(143, 211, 244, 80), width=1)
    draw.arc([866, 168, 1076, 378], start=200, end=340, fill=BLUE_300, width=3)
    draw.arc([886, 188, 1056, 358], start=20, end=160, fill=(28, 143, 122, 160), width=3)
    draw.ellipse([956, 258, 986, 288], fill=WHITE)
    draw.text((1128, 430), "800+ 客户  ·  6000㎡ 基地  ·  40+ 研发", font=font(FONT_CN_LIGHT, 19), fill=(176, 207, 232), anchor="ra")

    draw.line([(72, 512), (1128, 512)], fill=(255, 255, 255), width=1)
    draw.text(
        (72, 540),
        "澜启流体设备（苏州）有限公司",
        font=font(FONT_CN, 22),
        fill=WHITE,
    )
    draw.text(
        (72, 576),
        "国家高新技术企业 · ISO 9001 · 江苏省专精特新中小企业",
        font=font(FONT_CN_LIGHT, 16),
        fill=(156, 188, 216),
    )
    draw.text(
        (930, 576),
        "面试演示项目",
        font=font(FONT_CN_LIGHT, 14),
        fill=(120, 152, 184),
    )

    image.convert("RGB").save(PUBLIC / "og-default.png", optimize=True)


def make_icon() -> None:
    size = 180
    image = gradient(size, size, BLUE_500, NAVY_800).convert("RGBA")
    draw = ImageDraw.Draw(image)
    draw_logo(draw, 20, 20, 140)
    image.convert("RGB").save(PUBLIC / "apple-touch-icon.png", optimize=True)


if __name__ == "__main__":
    PUBLIC.mkdir(exist_ok=True)
    make_og()
    make_icon()
    print("generated public/og-default.png and public/apple-touch-icon.png")
