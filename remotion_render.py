"""Remotion video rendering integration."""
import os
import subprocess
import shutil
from config import OUTPUT_DIR

REMOTION_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "remotion")

# Composition ID -> output filename mapping
COMPOSITIONS = {
    "tiktok": "GavioTikTok",
    "feed": "GavioFeed",
    "youtube": "GavioYouTube",
    "story": "GavioStory",
    "hero": "GavioHero",
}


def render_composition(template_name: str) -> str:
    """Render a Remotion composition to MP4."""
    comp_id = COMPOSITIONS.get(template_name)
    if not comp_id:
        raise ValueError(f"Unknown template: {template_name}. Available: {list(COMPOSITIONS.keys())}")

    output_path = os.path.join(OUTPUT_DIR, f"gavio_ad_{template_name}.mp4")
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Use npx remotion render
    cmd = [
        "npx", "remotion", "render",
        "src/index.ts",
        comp_id,
        output_path,
        "--gl=angle-egl",
        "--concurrency=1",
        "--log=error",
    ]

    # Set Chromium path for Remotion
    env = os.environ.copy()
    env["PUPPETEER_EXECUTABLE_PATH"] = os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium")

    result = subprocess.run(
        cmd,
        cwd=REMOTION_DIR,
        capture_output=True,
        text=True,
        timeout=600,
        env=env,
    )

    if result.returncode != 0:
        error_msg = result.stderr[-800:] if result.stderr else "Unknown error"
        raise RuntimeError(f"Remotion render failed for '{template_name}': {error_msg}")

    if not os.path.exists(output_path):
        raise RuntimeError(f"Output file not found: {output_path}")

    return output_path


def render_all() -> dict[str, str]:
    """Render all compositions."""
    results = {}
    for name in COMPOSITIONS:
        try:
            path = render_composition(name)
            results[name] = path
        except Exception as e:
            results[name] = f"ERROR: {e}"
    return results
