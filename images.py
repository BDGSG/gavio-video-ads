"""Download and prepare product images for video generation."""
import os
import httpx
from PIL import Image
from config import PRODUCT_IMAGES, IMAGES_DIR, TEMP_DIR

async def download_images() -> list[str]:
    """Download all CJ product images and return local paths."""
    os.makedirs(IMAGES_DIR, exist_ok=True)
    paths = []
    async with httpx.AsyncClient(timeout=30) as client:
        for i, url in enumerate(PRODUCT_IMAGES):
            ext = url.rsplit(".", 1)[-1]
            path = os.path.join(IMAGES_DIR, f"product_{i:02d}.{ext}")
            if not os.path.exists(path):
                resp = await client.get(url)
                if resp.status_code == 200:
                    with open(path, "wb") as f:
                        f.write(resp.content)
            if os.path.exists(path):
                paths.append(path)
    return paths


def prepare_image(src_path: str, width: int, height: int, output_path: str):
    """Resize and crop image to exact dimensions with padding."""
    img = Image.open(src_path).convert("RGBA")

    # Create background
    bg = Image.new("RGBA", (width, height), (15, 15, 25, 255))

    # Scale image to fit within frame (80% of frame)
    max_w = int(width * 0.8)
    max_h = int(height * 0.65)
    img.thumbnail((max_w, max_h), Image.LANCZOS)

    # Center
    x = (width - img.width) // 2
    y = (height - img.height) // 2
    bg.paste(img, (x, y), img if img.mode == "RGBA" else None)

    bg.convert("RGB").save(output_path, "JPEG", quality=95)
    return output_path


def prepare_image_fullbleed(src_path: str, width: int, height: int, output_path: str):
    """Resize image to cover entire frame (crop if needed)."""
    img = Image.open(src_path).convert("RGB")

    # Calculate scale to cover
    scale = max(width / img.width, height / img.height)
    new_w = int(img.width * scale)
    new_h = int(img.height * scale)
    img = img.resize((new_w, new_h), Image.LANCZOS)

    # Center crop
    left = (new_w - width) // 2
    top = (new_h - height) // 2
    img = img.crop((left, top, left + width, top + height))

    img.save(output_path, "JPEG", quality=95)
    return output_path


def prepare_frames(image_paths: list[str], width: int, height: int) -> list[str]:
    """Prepare all images for a given video format."""
    os.makedirs(TEMP_DIR, exist_ok=True)
    frames = []
    for i, path in enumerate(image_paths):
        out = os.path.join(TEMP_DIR, f"frame_{width}x{height}_{i:02d}.jpg")
        prepare_image(path, width, height, out)
        frames.append(out)
    return frames
