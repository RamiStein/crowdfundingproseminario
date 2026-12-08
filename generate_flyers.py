import os
import qrcode
from PIL import Image, ImageDraw, ImageFont

# Paths
INPUT_IMAGE_PATH = r"C:/Users/Rami/.gemini/antigravity/brain/6dc96189-ad79-439d-af56-abee59596fa8/.user_uploaded/media_1795730593274_deef3ad1.jpg"
FONT_SERIF_BOLD = "fonts_flyer/CormorantGaramond-Bold.ttf"
FONT_SERIF_MED = "fonts_flyer/CormorantGaramond-SemiBold.ttf"
FONT_SANS_BOLD = "fonts_flyer/PlusJakartaSans-Bold.ttf"
FONT_SANS_MED = "fonts_flyer/PlusJakartaSans-Medium.ttf"

BG_COLOR = (18, 13, 10, 255)
GOLD_PRIMARY = (229, 192, 123)
GOLD_MUTED = (195, 155, 95)
TEXT_WHITE = (255, 250, 242)
TEXT_MUTED = (195, 180, 165)
GREEN_ACCENT = (185, 235, 185)


def create_qr(data, size=210):
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=1,
    )
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#26170d", back_color="#faf6f0").convert("RGBA")
    img = img.resize((size, size), Image.Resampling.LANCZOS)

    mask = Image.new("L", (size, size), 0)
    draw_mask = ImageDraw.Draw(mask)
    draw_mask.rounded_rectangle([(0, 0), (size, size)], radius=18, fill=255)

    rounded_qr = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    rounded_qr.paste(img, (0, 0), mask=mask)

    bordered = Image.new("RGBA", (size + 4, size + 4), (0, 0, 0, 0))
    b_draw = ImageDraw.Draw(bordered)
    b_draw.rounded_rectangle(
        [(0, 0), (size + 3, size + 3)],
        radius=20,
        outline=(218, 175, 95, 210),
        width=2,
    )
    bordered.paste(rounded_qr, (2, 2), mask=mask)
    return bordered


def draw_text_with_shadow(
    draw, pos, text, font, fill, shadow_fill=(10, 7, 5, 220), offset=(2, 2)
):
    x, y = pos
    ox, oy = offset
    draw.text((x + ox, y + oy), text, font=font, fill=shadow_fill)
    draw.text((x, y), text, font=font, fill=fill)


def draw_pill_centered(
    draw,
    x,
    cy,
    text,
    font,
    bg=(48, 34, 23, 245),
    outline=(218, 175, 95, 185),
    text_color=GOLD_PRIMARY,
    padding=(16, 7),
    min_width=0,
):
    """
    Draws a pill horizontally starting at x and vertically centered at cy.
    Returns (pill_width, pill_height).
    """
    px, py = padding
    bbox = font.getbbox(text)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    w = max(min_width, tw + px * 2)
    h = th + py * 2

    top = int(round(cy - h / 2))
    bot = top + h
    draw.rounded_rectangle(
        [(x, top), (x + w, bot)],
        radius=h // 2,
        fill=bg,
        outline=outline,
        width=1,
    )
    # Center text vertically and horizontally inside the pill
    draw.text((x + w / 2, cy), text, font=font, fill=text_color, anchor="mm")
    return w, h


def draw_inline_segments(draw, start_x, cy, segments):
    """
    Draws sequential text segments vertically centered along cy (or baseline-matched via 'lm' + y_offset).
    Each segment is a tuple: (text, font, fill, gap_after, y_offset)
    Returns final x position.
    """
    curr_x = start_x
    for seg in segments:
        text, font, fill, gap_after = seg[0], seg[1], seg[2], seg[3]
        y_off = seg[4] if len(seg) > 4 else 0
        draw.text((curr_x, cy + y_off), text, font=font, fill=fill, anchor="lm")
        adv = draw.textlength(text, font=font)
        curr_x += adv + gap_after
    return curr_x


def generate_vertical_story():
    """Format: 1080 x 1920 (WhatsApp Status / Instagram Story / 9:16)"""
    WIDTH, HEIGHT = 1080, 1920
    canvas = Image.new("RGBA", (WIDTH, HEIGHT), BG_COLOR)

    # 1. Base artwork placement
    art = Image.open(INPUT_IMAGE_PATH).convert("RGBA")
    art_w = 1080
    art_h = int(art.height * (art_w / art.width))  # 810
    art_resized = art.resize((art_w, art_h), Image.Resampling.LANCZOS)

    art_y = 160
    canvas.paste(art_resized, (0, art_y))

    # Top blend
    fade_top_len = art_y + 130
    fade_top = Image.new("RGBA", (WIDTH, fade_top_len), (0, 0, 0, 0))
    d_top = ImageDraw.Draw(fade_top)
    for y in range(fade_top_len):
        alpha = int(255 * (1.0 - (y / fade_top_len) ** 1.3))
        d_top.line([(0, y), (WIDTH, y)], fill=(18, 13, 10, alpha))
    canvas.alpha_composite(fade_top, (0, 0))

    # Bottom blend
    fade_start = art_y + art_h - 220
    fade_len = HEIGHT - fade_start
    fade_bottom = Image.new("RGBA", (WIDTH, fade_len), (0, 0, 0, 0))
    d_bot = ImageDraw.Draw(fade_bottom)
    for y in range(fade_len):
        alpha = int(255 * min(1.0, (y / (fade_len * 0.40)) ** 1.1))
        d_bot.line([(0, y), (WIDTH, y)], fill=(18, 13, 10, alpha))
    canvas.alpha_composite(fade_bottom, (0, fade_start))

    # Delicate shadow overlay on the left side
    side_fade = Image.new("RGBA", (660, art_h), (0, 0, 0, 0))
    d_side = ImageDraw.Draw(side_fade)
    for x in range(660):
        alpha = int(175 * (1.0 - (x / 660) ** 1.4))
        d_side.line([(x, 0), (x, art_h)], fill=(18, 13, 10, alpha))
    canvas.alpha_composite(side_fade, (0, art_y))

    draw = ImageDraw.Draw(canvas)

    font_sub_top = ImageFont.truetype(FONT_SANS_BOLD, 22)
    font_title_top = ImageFont.truetype(FONT_SERIF_BOLD, 48)
    font_badge_top = ImageFont.truetype(FONT_SANS_BOLD, 16)
    font_badge = ImageFont.truetype(FONT_SANS_BOLD, 15)

    font_quote = ImageFont.truetype(FONT_SERIF_BOLD, 42)
    font_quote_sub = ImageFont.truetype(FONT_SERIF_MED, 28)

    font_sec_title = ImageFont.truetype(FONT_SANS_BOLD, 22)
    font_label = ImageFont.truetype(FONT_SANS_MED, 18)
    font_alias_large = ImageFont.truetype(FONT_SERIF_BOLD, 35)
    font_desc = ImageFont.truetype(FONT_SANS_MED, 17)
    font_email = ImageFont.truetype(FONT_SANS_BOLD, 18)
    font_phone = ImageFont.truetype(FONT_SANS_BOLD, 19)
    font_url = ImageFont.truetype(FONT_SANS_BOLD, 22)
    font_footer = ImageFont.truetype(FONT_SANS_MED, 16)

    # --- HEADER ---
    draw.text(
        (WIDTH // 2, 75),
        "COMUNIDAD DE CRISTIANOS",
        font=font_sub_top,
        fill=GOLD_PRIMARY,
        anchor="mm",
    )
    draw.text(
        (WIDTH // 2, 125),
        "Proseminario Latinoamericano",
        font=font_title_top,
        fill=TEXT_WHITE,
        anchor="mm",
    )
    draw.line(
        [(WIDTH // 2 - 120, 155), (WIDTH // 2 + 120, 155)],
        fill=(195, 155, 95, 160),
        width=1,
    )

    # --- ARTWORK ZONE ---
    quote_y = 365
    draw_pill_centered(
        draw, 80, quote_y, "CAMPAÑA SOLIDARIA 2027", font=font_badge_top, padding=(18, 8)
    )

    quote_lines = [
        "«Cada contribución",
        "es una forma de",
        "hacer posible este",
        "camino sacramental»",
    ]
    qy = quote_y + 42
    for ql in quote_lines:
        draw_text_with_shadow(
            draw,
            (80, qy),
            ql,
            font_quote,
            fill=TEXT_WHITE,
            shadow_fill=(10, 7, 5, 230),
            offset=(2, 2),
        )
        qy += 52

    draw_text_with_shadow(
        draw,
        (80, qy + 15),
        "Viaje de Inmersión en la Tierra",
        font=font_quote_sub,
        fill=(240, 215, 165),
    )
    draw_text_with_shadow(
        draw,
        (80, qy + 50),
        "11 al 20 de Enero • Granja Épicos",
        font=font_quote_sub,
        fill=(215, 190, 150),
    )

    # --- DONATION DETAILS SECTION ---
    box_top = 1035
    draw.text(
        (WIDTH // 2, box_top),
        "DATOS OFICIALES PARA COLABORAR",
        font=font_sec_title,
        fill=GOLD_PRIMARY,
        anchor="mm",
    )
    draw.line(
        [(WIDTH // 2 - 170, box_top + 20), (WIDTH // 2 + 170, box_top + 20)],
        fill=(180, 140, 75, 120),
        width=1,
    )

    # Card 1: Pesos Argentinos (Aligned with Card 2 column grid!)
    c1_w = 920
    c1_h = 152
    cx = (WIDTH - c1_w) // 2
    c1_y = box_top + 44

    card_bg = Image.new("RGBA", (c1_w, c1_h), (32, 22, 16, 235))
    c_mask = Image.new("L", (c1_w, c1_h), 0)
    ImageDraw.Draw(c_mask).rounded_rectangle([(0, 0), (c1_w, c1_h)], radius=22, fill=255)
    c_border = Image.new("RGBA", (c1_w, c1_h), (0, 0, 0, 0))
    ImageDraw.Draw(c_border).rounded_rectangle(
        [(0, 0), (c1_w - 1, c1_h - 1)],
        radius=22,
        outline=(195, 155, 95, 150),
        width=1,
    )
    canvas.paste(card_bg, (cx, c1_y), mask=c_mask)
    canvas.alpha_composite(c_border, (cx, c1_y))

    lx = cx + 36
    PILL_COL_W = 182
    VAL_X = lx + PILL_COL_W + 20

    row1_cy = c1_y + 42
    draw_pill_centered(
        draw,
        lx,
        row1_cy,
        "ARGENTINA (ARS)",
        font=font_badge,
        bg=(55, 38, 25, 245),
        padding=(14, 6),
        min_width=PILL_COL_W,
    )
    draw_inline_segments(
        draw,
        VAL_X,
        row1_cy,
        [
            ("Alias:", font_label, TEXT_MUTED, 14, 1),
            ("secretaria.rectoria", font_alias_large, TEXT_WHITE, 0, -2),
        ],
    )

    row2_cy = c1_y + 84
    draw.text(
        (VAL_X, row2_cy),
        "Banco: Brubank  •  Caja de Ahorro",
        font=font_desc,
        fill=TEXT_MUTED,
        anchor="lm",
    )

    row3_cy = c1_y + 118
    draw.text(
        (VAL_X, row3_cy),
        "Titular: María Cecilia Fernanda Madero",
        font=font_desc,
        fill=(210, 195, 180),
        anchor="lm",
    )

    # Card 2: Dólares, PayPal & Comprobantes (aligned table column!)
    c2_y = c1_y + c1_h + 18
    c2_h = 186

    card2_bg = Image.new("RGBA", (c1_w, c2_h), (32, 22, 16, 235))
    c2_mask = Image.new("L", (c1_w, c2_h), 0)
    ImageDraw.Draw(c2_mask).rounded_rectangle([(0, 0), (c1_w, c2_h)], radius=22, fill=255)
    c2_border = Image.new("RGBA", (c1_w, c2_h), (0, 0, 0, 0))
    ImageDraw.Draw(c2_border).rounded_rectangle(
        [(0, 0), (c1_w - 1, c2_h - 1)],
        radius=22,
        outline=(195, 155, 95, 150),
        width=1,
    )
    canvas.paste(card2_bg, (cx, c2_y), mask=c2_mask)
    canvas.alpha_composite(c2_border, (cx, c2_y))

    # Row USD
    usd_cy = c2_y + 40
    draw_pill_centered(
        draw,
        lx,
        usd_cy,
        "DÓLARES (USD)",
        font=font_badge,
        bg=(55, 38, 25, 245),
        padding=(14, 6),
        min_width=PILL_COL_W,
    )
    draw_inline_segments(
        draw,
        VAL_X,
        usd_cy,
        [
            ("Alias USD:", font_label, TEXT_MUTED, 14, 1),
            ("secretaria.rec.usd", font_alias_large, TEXT_WHITE, 0, -2),
        ],
    )

    # Row PayPal
    pp_cy = c2_y + 95
    draw_pill_centered(
        draw,
        lx,
        pp_cy,
        "PAYPAL EXTERIOR",
        font=font_badge,
        bg=(55, 38, 25, 245),
        padding=(14, 6),
        min_width=PILL_COL_W,
    )
    draw.text(
        (VAL_X, pp_cy),
        "proseminariolatinoamericano@comunidaddecristianos.org",
        font=font_email,
        fill=(245, 235, 220),
        anchor="lm",
    )

    # Row Comprobantes WhatsApp
    wa_cy = c2_y + 146
    draw_pill_centered(
        draw,
        lx,
        wa_cy,
        "COMPROBANTES",
        font=font_badge,
        bg=(28, 48, 30, 245),
        outline=(130, 190, 130, 185),
        text_color=GREEN_ACCENT,
        padding=(14, 6),
        min_width=PILL_COL_W,
    )
    draw_inline_segments(
        draw,
        VAL_X,
        wa_cy,
        [
            ("Enviar por WhatsApp al:", font_label, TEXT_MUTED, 12, 0),
            ("223 526 3962 (Gabriela)", font_phone, GREEN_ACCENT, 0, 0),
        ],
    )

    # --- QR & OFFICIAL WEBSITE FOOTER ---
    qr_block_y = c2_y + c2_h + 34
    qr_img = create_qr("https://crowdfundingproseminario.vercel.app", size=180)
    qr_x = cx + 45
    canvas.alpha_composite(qr_img, (qr_x, qr_block_y))

    text_x = qr_x + 215
    draw.text(
        (text_x, qr_block_y + 22),
        "WEB OFICIAL & CAMPAÑA EN VIVO",
        font=font_sec_title,
        fill=GOLD_PRIMARY,
        anchor="lm",
    )
    draw.text(
        (text_x, qr_block_y + 56),
        "crowdfundingproseminario.vercel.app",
        font=font_url,
        fill=TEXT_WHITE,
        anchor="lm",
    )
    draw.text(
        (text_x, qr_block_y + 98),
        "•  Escaneá el código QR o ingresá directamente",
        font=font_desc,
        fill=TEXT_MUTED,
        anchor="lm",
    )
    draw.text(
        (text_x, qr_block_y + 126),
        "•  Conocé el proyecto y seguí la recaudación en vivo",
        font=font_desc,
        fill=TEXT_MUTED,
        anchor="lm",
    )
    draw.text(
        (text_x, qr_block_y + 154),
        "•  Información disponible en Español, Alemán y Portugués",
        font=font_desc,
        fill=TEXT_MUTED,
        anchor="lm",
    )

    # Bottom footnote
    draw.text(
        (WIDTH // 2, HEIGHT - 45),
        "Iniciativa de estudiantes del Proseminario de la Comunidad de Cristianos",
        font=font_footer,
        fill=(150, 135, 120),
        anchor="mm",
    )

    out_rgb = canvas.convert("RGB")
    out_rgb.save("public/flyer-proseminario-vertical.jpg", "JPEG", quality=95)
    print("Vertical Story Flyer saved: public/flyer-proseminario-vertical.jpg")


def generate_square_post():
    """Format: 1080 x 1350 (Instagram Post / WhatsApp Chat Picture 4:5)"""
    WIDTH, HEIGHT = 1080, 1350
    canvas = Image.new("RGBA", (WIDTH, HEIGHT), BG_COLOR)

    # 1. Base artwork
    art = Image.open(INPUT_IMAGE_PATH).convert("RGBA")
    art_w = 1080
    art_h = int(art.height * (art_w / art.width))  # 810
    art_resized = art.resize((art_w, art_h), Image.Resampling.LANCZOS)

    art_y = 100
    canvas.paste(art_resized, (0, art_y))

    # Top blend
    fade_top = Image.new("RGBA", (WIDTH, 170), (0, 0, 0, 0))
    d_top = ImageDraw.Draw(fade_top)
    for y in range(170):
        alpha = int(255 * (1.0 - (y / 170) ** 1.3))
        d_top.line([(0, y), (WIDTH, y)], fill=(18, 13, 10, alpha))
    canvas.alpha_composite(fade_top, (0, 0))

    # Bottom blend
    fade_start = art_y + art_h - 240
    fade_len = HEIGHT - fade_start
    fade_bottom = Image.new("RGBA", (WIDTH, fade_len), (0, 0, 0, 0))
    d_bot = ImageDraw.Draw(fade_bottom)
    for y in range(fade_len):
        alpha = int(255 * min(1.0, (y / (fade_len * 0.42)) ** 1.1))
        d_bot.line([(0, y), (WIDTH, y)], fill=(18, 13, 10, alpha))
    canvas.alpha_composite(fade_bottom, (0, fade_start))

    # Subtle side shadow on left
    side_fade = Image.new("RGBA", (630, art_h), (0, 0, 0, 0))
    d_side = ImageDraw.Draw(side_fade)
    for x in range(630):
        alpha = int(175 * (1.0 - (x / 630) ** 1.4))
        d_side.line([(x, 0), (x, art_h)], fill=(18, 13, 10, alpha))
    canvas.alpha_composite(side_fade, (0, art_y))

    draw = ImageDraw.Draw(canvas)

    font_sub_top = ImageFont.truetype(FONT_SANS_BOLD, 20)
    font_title_top = ImageFont.truetype(FONT_SERIF_BOLD, 42)
    font_badge_top = ImageFont.truetype(FONT_SANS_BOLD, 15)
    font_badge = ImageFont.truetype(FONT_SANS_BOLD, 14)

    font_quote = ImageFont.truetype(FONT_SERIF_BOLD, 36)
    font_quote_sub = ImageFont.truetype(FONT_SERIF_MED, 24)

    font_sec_title = ImageFont.truetype(FONT_SANS_BOLD, 20)
    font_label = ImageFont.truetype(FONT_SANS_MED, 16)
    font_alias_large = ImageFont.truetype(FONT_SERIF_BOLD, 31)
    font_desc = ImageFont.truetype(FONT_SANS_MED, 15)
    font_email = ImageFont.truetype(FONT_SANS_BOLD, 15)
    font_phone = ImageFont.truetype(FONT_SANS_BOLD, 17)
    font_url = ImageFont.truetype(FONT_SANS_BOLD, 20)
    font_footer = ImageFont.truetype(FONT_SANS_MED, 15)

    # Header
    draw.text(
        (WIDTH // 2, 50),
        "COMUNIDAD DE CRISTIANOS",
        font=font_sub_top,
        fill=GOLD_PRIMARY,
        anchor="mm",
    )
    draw.text(
        (WIDTH // 2, 92),
        "Proseminario Latinoamericano",
        font=font_title_top,
        fill=TEXT_WHITE,
        anchor="mm",
    )

    # Quote
    qy = 252
    draw_pill_centered(
        draw,
        70,
        qy,
        "CAMPAÑA SOLIDARIA • INMERSIÓN 2027",
        font=font_badge_top,
        padding=(16, 7),
    )
    quote_lines = [
        "«Cada contribución hace posible",
        "este camino formativo y sacramental»",
    ]
    qy += 34
    for ql in quote_lines:
        draw_text_with_shadow(
            draw,
            (70, qy),
            ql,
            font_quote,
            fill=TEXT_WHITE,
            shadow_fill=(10, 7, 5, 230),
            offset=(2, 2),
        )
        qy += 44
    draw_text_with_shadow(
        draw,
        (70, qy + 10),
        "Granja Épicos • 11 al 20 de Enero",
        font=font_quote_sub,
        fill=(230, 205, 160),
    )

    # Single Combined Modern Donation Card
    card_w = 960
    card_h = 380
    cx = (WIDTH - card_w) // 2
    cy = 725

    card_bg = Image.new("RGBA", (card_w, card_h), (30, 21, 15, 235))
    c_mask = Image.new("L", (card_w, card_h), 0)
    ImageDraw.Draw(c_mask).rounded_rectangle([(0, 0), (card_w, card_h)], radius=24, fill=255)
    c_border = Image.new("RGBA", (card_w, card_h), (0, 0, 0, 0))
    ImageDraw.Draw(c_border).rounded_rectangle(
        [(0, 0), (card_w - 1, card_h - 1)],
        radius=24,
        outline=(195, 155, 95, 150),
        width=1,
    )
    canvas.paste(card_bg, (cx, cy), mask=c_mask)
    canvas.alpha_composite(c_border, (cx, cy))

    # Left Column: Clean 2-column grid alignment (Badge column -> Content column)
    lx = cx + 34
    draw.text(
        (lx, cy + 36),
        "¿CÓMO COLABORAR?",
        font=font_sec_title,
        fill=GOLD_PRIMARY,
        anchor="lm",
    )

    # Uniform badge width guarantees every row starts on the exact same vertical line
    PILL_COL_W = 156
    VAL_X = lx + PILL_COL_W + 18

    # 1. ARS Row
    ars_cy = cy + 88
    draw_pill_centered(
        draw,
        lx,
        ars_cy,
        "PESOS (ARS)",
        font=font_badge,
        bg=(50, 35, 24, 245),
        padding=(12, 6),
        min_width=PILL_COL_W,
    )
    draw_inline_segments(
        draw,
        VAL_X,
        ars_cy,
        [
            ("Alias:", font_label, TEXT_MUTED, 12, 1),
            ("secretaria.rectoria", font_alias_large, TEXT_WHITE, 0, -2),
        ],
    )
    # Subtitle aligned cleanly under the value column (or full row)
    draw.text(
        (VAL_X, cy + 124),
        "Banco: Brubank  •  Titular: María Cecilia Fernanda Madero",
        font=font_desc,
        fill=(195, 180, 165),
        anchor="lm",
    )

    # Subtle horizontal separator lines for visual clarity
    div_x = cx + 692
    draw.line([(lx, cy + 152), (div_x - 28, cy + 152)], fill=(180, 140, 80, 45), width=1)

    # 2. USD Row
    usd_cy = cy + 186
    draw_pill_centered(
        draw,
        lx,
        usd_cy,
        "DÓLARES (USD)",
        font=font_badge,
        bg=(50, 35, 24, 245),
        padding=(12, 6),
        min_width=PILL_COL_W,
    )
    draw_inline_segments(
        draw,
        VAL_X,
        usd_cy,
        [
            ("Alias USD:", font_label, TEXT_MUTED, 12, 1),
            ("secretaria.rec.usd", font_alias_large, TEXT_WHITE, 0, -2),
        ],
    )

    draw.line([(lx, cy + 220), (div_x - 28, cy + 220)], fill=(180, 140, 80, 45), width=1)

    # 3. PayPal Row
    pp_cy = cy + 254
    draw_pill_centered(
        draw,
        lx,
        pp_cy,
        "PAYPAL",
        font=font_badge,
        bg=(50, 35, 24, 245),
        padding=(12, 6),
        min_width=PILL_COL_W,
    )
    draw.text(
        (VAL_X, pp_cy),
        "proseminariolatinoamericano@comunidaddecristianos.org",
        font=font_email,
        fill=(242, 232, 218),
        anchor="lm",
    )

    draw.line([(lx, cy + 288), (div_x - 28, cy + 288)], fill=(180, 140, 80, 45), width=1)

    # 4. Comprobantes WhatsApp Row
    wa_cy = cy + 326
    draw_pill_centered(
        draw,
        lx,
        wa_cy,
        "COMPROBANTES",
        font=font_badge,
        bg=(26, 46, 28, 245),
        outline=(130, 190, 130, 185),
        text_color=GREEN_ACCENT,
        padding=(12, 6),
        min_width=PILL_COL_W,
    )
    draw_inline_segments(
        draw,
        VAL_X,
        wa_cy,
        [
            ("WhatsApp:", font_label, TEXT_MUTED, 10, 0),
            ("223 526 3962 (Gabriela)", font_phone, GREEN_ACCENT, 0, 0),
        ],
    )

    # Vertical line separator before QR column
    draw.line(
        [(div_x, cy + 30), (div_x, cy + card_h - 30)],
        fill=(180, 140, 80, 100),
        width=1,
    )

    # Right Column: QR Code & Call to Action (horizontally centered in right pane)
    right_pane_center_x = div_x + (card_w - (div_x - cx)) // 2
    qr_size = 180
    qr_img = create_qr("https://crowdfundingproseminario.vercel.app", size=qr_size)
    qr_x = right_pane_center_x - (qr_size + 4) // 2
    qr_y = cy + 46
    canvas.alpha_composite(qr_img, (qr_x, qr_y))

    draw.text(
        (right_pane_center_x, qr_y + 212),
        "ESCANEA PARA DONAR",
        font=ImageFont.truetype(FONT_SANS_BOLD, 13),
        fill=GOLD_PRIMARY,
        anchor="mm",
    )
    draw.text(
        (right_pane_center_x, qr_y + 236),
        "Web y contador en vivo",
        font=ImageFont.truetype(FONT_SANS_MED, 13),
        fill=TEXT_MUTED,
        anchor="mm",
    )
    draw.text(
        (right_pane_center_x, qr_y + 258),
        "Info en ES • DE • PT",
        font=ImageFont.truetype(FONT_SANS_MED, 12),
        fill=(160, 145, 130),
        anchor="mm",
    )

    # Footer
    draw.text(
        (WIDTH // 2, cy + card_h + 38),
        "Web oficial: crowdfundingproseminario.vercel.app",
        font=font_url,
        fill=TEXT_WHITE,
        anchor="mm",
    )
    draw.text(
        (WIDTH // 2, HEIGHT - 35),
        "Grupo de Estudiantes del Proseminario de la Comunidad de Cristianos",
        font=font_footer,
        fill=(150, 135, 120),
        anchor="mm",
    )

    out_rgb = canvas.convert("RGB")
    out_rgb.save("public/flyer-proseminario-post.jpg", "JPEG", quality=95)
    print("Post Flyer saved: public/flyer-proseminario-post.jpg")


if __name__ == "__main__":
    generate_vertical_story()
    generate_square_post()
