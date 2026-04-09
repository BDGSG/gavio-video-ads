import os
from dotenv import load_dotenv

load_dotenv()

# Directories
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.environ.get("OUTPUT_DIR", "/data/gavio_video_ads/output")
ASSETS_DIR = os.environ.get("ASSETS_DIR", "/data/gavio_video_ads/assets")
MUSIC_DIR = os.path.join(ASSETS_DIR, "music")
FONTS_DIR = os.path.join(ASSETS_DIR, "fonts")
IMAGES_DIR = os.path.join(ASSETS_DIR, "images")
TEMP_DIR = "/tmp/gavio_video"

# Product
PRODUCT_NAME = "Gavio MagCharge 3-en-1"
PRODUCT_PRICE = "39,90€"
PRODUCT_OLD_PRICE = "59,90€"
PRODUCT_TAGLINE = "Chargez tout. Un seul geste."
PRODUCT_URL = "gavio.fr"

# CJ Product Images
PRODUCT_IMAGES = [
    "https://cf.cjdropshipping.com/eba5f6e8-9b22-4d3d-aa8e-9b7856b4b22f.png",
    "https://cf.cjdropshipping.com/0801bac6-8be3-4ad7-b7a1-52410050027d.png",
    "https://cf.cjdropshipping.com/982a06ce-4903-4afb-a041-99440a53a5e7.png",
    "https://cf.cjdropshipping.com/3401b17c-e4b2-47e0-afb2-42ac0bb3b959.png",
    "https://cf.cjdropshipping.com/58767d66-5cfa-42b1-9f72-0717a11cae01.png",
    "https://cf.cjdropshipping.com/9f124dec-ad60-4ed9-a4bc-e93aaaad467e.png",
    "https://cf.cjdropshipping.com/8bcd018f-5a91-4fa6-a46a-452bd7be9c34.jpg",
    "https://cf.cjdropshipping.com/c9b31dca-5694-4358-a7e9-248461a38199.jpg",
    "https://cf.cjdropshipping.com/a2da1cc2-2c1c-4d18-9264-6376d7fedfb4.png",
]

# Video templates
TEMPLATES = {
    "tiktok": {"width": 1080, "height": 1920, "duration": 20, "fps": 30, "label": "TikTok / Reels"},
    "feed": {"width": 1080, "height": 1080, "duration": 15, "fps": 30, "label": "Facebook / Instagram Feed"},
    "youtube": {"width": 1920, "height": 1080, "duration": 15, "fps": 30, "label": "YouTube Pre-roll"},
    "story": {"width": 1080, "height": 1920, "duration": 12, "fps": 30, "label": "Story (IG/FB)"},
    "hero": {"width": 1920, "height": 1080, "duration": 20, "fps": 30, "label": "Hero Website"},
}

# Font
FONT_FILE = os.path.join(FONTS_DIR, "Montserrat-Bold.ttf")
FONT_REGULAR = os.path.join(FONTS_DIR, "Montserrat-Regular.ttf")

def init_directories():
    for d in [OUTPUT_DIR, ASSETS_DIR, MUSIC_DIR, FONTS_DIR, IMAGES_DIR, TEMP_DIR]:
        os.makedirs(d, exist_ok=True)
