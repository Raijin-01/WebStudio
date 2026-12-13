"""Paint the miniature's original sign sheet. Only the raster artwork is embedded."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

path = Path(__file__).parent
sheet = Image.new("RGB", (1024, 1024), "#efe4ca")
draw = ImageDraw.Draw(sheet)
font_file = "C:/Windows/Fonts/YuGothB.ttc"
def lettering(region, text, color, size):
    x, y, w, h = region
    font = ImageFont.truetype(font_file, size)
    while draw.textlength(text, font=font) > w - 12:
        size -= 1
        font = ImageFont.truetype(font_file, size)
    draw.text((x+w/2, y+h/2), text, fill=color, font=font, anchor="mm")

signs = [
    ("みどり マート", "MIDORI   •   MART", "#edeeda", "#246951"),
    ("喫茶 すずめ", "KISSA  SUZUME", "#483024", "#f4d79c"),
    ("花 の 店", "HANA  FLORIST", "#58735c", "#fff0cb"),
    ("朝日荘", "ASAHI  APARTMENTS", "#dedcc8", "#3c4946"),
    ("止まれ", "STOP", "#ae3e2c", "#fff0dc"),
    ("三丁目", "YANAKA  3-CHOME", "#24555e", "#fff2dd"),
    ("酒  •  米", "SAKE   &   RICE", "#f5dfac", "#713a26"),
    ("東京小景", "TOKYO   MINIATURE", "#b29767", "#302c23"),
]
for i,(jp,en,bg,fg) in enumerate(signs):
    x,y=(i%2)*512,(i//2)*256
    draw.rectangle((x,y,x+511,y+255), fill=bg)
    draw.rectangle((x+7,y+7,x+504,y+248), outline=fg, width=3)
    lettering((x,y+5,512,158),jp,fg,93)
    lettering((x,y+167,512,65),en,fg,32)
sheet.save(path/"signs.png", optimize=True)
