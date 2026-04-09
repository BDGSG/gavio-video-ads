"""FFmpeg-based video generation for product ads."""
import os
import subprocess
import shutil
from config import (
    TEMPLATES, PRODUCT_NAME, PRODUCT_PRICE, PRODUCT_OLD_PRICE,
    PRODUCT_TAGLINE, PRODUCT_URL, FONT_FILE, FONT_REGULAR,
    OUTPUT_DIR, TEMP_DIR, MUSIC_DIR
)
from images import prepare_frames


def _get_font(bold=True):
    """Return font path, fallback to system font."""
    font = FONT_FILE if bold else FONT_REGULAR
    if os.path.exists(font):
        return font.replace("\\", "/").replace(":", "\\\\:")
    return "sans-serif"


def _find_music():
    """Find background music file."""
    if os.path.exists(MUSIC_DIR):
        for f in os.listdir(MUSIC_DIR):
            if f.endswith((".mp3", ".wav", ".m4a")):
                return os.path.join(MUSIC_DIR, f)
    return None


def generate_ad(template_name: str, image_paths: list[str]) -> str:
    """Generate a video ad for the given template."""
    tpl = TEMPLATES[template_name]
    w, h, duration, fps = tpl["width"], tpl["height"], tpl["duration"], tpl["fps"]

    # Prepare frames
    frames = prepare_frames(image_paths, w, h)
    if not frames:
        raise ValueError("No frames available")

    # Calculate timing
    num_images = min(len(frames), 6)  # Max 6 images per ad
    frames = frames[:num_images]
    time_per_image = duration / num_images
    fade_duration = 0.5

    output_path = os.path.join(OUTPUT_DIR, f"gavio_ad_{template_name}.mp4")
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Build FFmpeg filter complex
    inputs = []
    filter_parts = []
    concat_inputs = []

    for i, frame in enumerate(frames):
        inputs.extend(["-loop", "1", "-t", str(time_per_image), "-i", frame])

        # Scale + fade transitions
        filter_parts.append(
            f"[{i}:v]scale={w}:{h}:force_original_aspect_ratio=disable,"
            f"format=yuv420p,"
            f"fade=t=in:st=0:d={fade_duration},"
            f"fade=t=out:st={time_per_image - fade_duration}:d={fade_duration}"
            f"[v{i}]"
        )
        concat_inputs.append(f"[v{i}]")

    # Concat all segments
    concat = "".join(concat_inputs)
    filter_parts.append(f"{concat}concat=n={num_images}:v=1:a=0[base]")

    # Text overlays depend on template
    font_bold = _get_font(True)
    font_reg = _get_font(False)

    if template_name in ("tiktok", "story"):
        # Vertical format - big text at bottom
        text_filters = (
            f"[base]"
            # Product name top
            f"drawtext=fontfile='{font_bold}':text='{PRODUCT_NAME}'"
            f":fontsize=52:fontcolor=white:x=(w-text_w)/2:y=80"
            f":shadowcolor=black@0.7:shadowx=2:shadowy=2,"
            # Tagline
            f"drawtext=fontfile='{font_reg}':text='{PRODUCT_TAGLINE}'"
            f":fontsize=36:fontcolor=white@0.9:x=(w-text_w)/2:y=h-320"
            f":shadowcolor=black@0.7:shadowx=2:shadowy=2,"
            # Price
            f"drawtext=fontfile='{font_bold}':text='{PRODUCT_PRICE}'"
            f":fontsize=72:fontcolor=#5c7cfa:x=(w-text_w)/2:y=h-240"
            f":shadowcolor=black@0.5:shadowx=2:shadowy=2,"
            # Old price strikethrough
            f"drawtext=fontfile='{font_reg}':text='{PRODUCT_OLD_PRICE}'"
            f":fontsize=36:fontcolor=#999999:x=(w-text_w)/2:y=h-170"
            f":shadowcolor=black@0.5:shadowx=1:shadowy=1,"
            # CTA
            f"drawtext=fontfile='{font_bold}':text='Commander maintenant'"
            f":fontsize=40:fontcolor=white"
            f":x=(w-text_w)/2:y=h-100"
            f":box=1:boxcolor=#5c7cfa@0.9:boxborderw=16"
            f"[final]"
        )
    elif template_name == "feed":
        # Square format - centered
        text_filters = (
            f"[base]"
            f"drawtext=fontfile='{font_bold}':text='{PRODUCT_NAME}'"
            f":fontsize=48:fontcolor=white:x=(w-text_w)/2:y=50"
            f":shadowcolor=black@0.7:shadowx=2:shadowy=2,"
            f"drawtext=fontfile='{font_reg}':text='{PRODUCT_TAGLINE}'"
            f":fontsize=32:fontcolor=white@0.9:x=(w-text_w)/2:y=h-200"
            f":shadowcolor=black@0.7:shadowx=2:shadowy=2,"
            f"drawtext=fontfile='{font_bold}':text='{PRODUCT_PRICE}'"
            f":fontsize=64:fontcolor=#5c7cfa:x=(w-text_w)/2:y=h-140"
            f":shadowcolor=black@0.5:shadowx=2:shadowy=2,"
            f"drawtext=fontfile='{font_bold}':text='{PRODUCT_URL}'"
            f":fontsize=28:fontcolor=white@0.7:x=(w-text_w)/2:y=h-60"
            f"[final]"
        )
    elif template_name in ("youtube", "hero"):
        # Horizontal format
        text_filters = (
            f"[base]"
            f"drawtext=fontfile='{font_bold}':text='{PRODUCT_NAME}'"
            f":fontsize=56:fontcolor=white:x=80:y=60"
            f":shadowcolor=black@0.7:shadowx=2:shadowy=2,"
            f"drawtext=fontfile='{font_reg}':text='{PRODUCT_TAGLINE}'"
            f":fontsize=36:fontcolor=white@0.9:x=80:y=h-160"
            f":shadowcolor=black@0.7:shadowx=2:shadowy=2,"
            f"drawtext=fontfile='{font_bold}':text='{PRODUCT_PRICE}'"
            f":fontsize=72:fontcolor=#5c7cfa:x=80:y=h-110"
            f":shadowcolor=black@0.5:shadowx=2:shadowy=2,"
        )
        if template_name == "youtube":
            text_filters += (
                f"drawtext=fontfile='{font_bold}':text='Commander maintenant'"
                f":fontsize=32:fontcolor=white:x=w-text_w-80:y=h-100"
                f":box=1:boxcolor=#5c7cfa@0.9:boxborderw=12"
                f"[final]"
            )
        else:
            # Hero: cleaner, no CTA button
            text_filters += (
                f"drawtext=fontfile='{font_reg}':text='{PRODUCT_URL}'"
                f":fontsize=28:fontcolor=white@0.5:x=w-text_w-80:y=h-70"
                f"[final]"
            )
    else:
        text_filters = f"[base]null[final]"

    filter_parts.append(text_filters)
    filter_complex = ";".join(filter_parts)

    # Build FFmpeg command
    cmd = ["ffmpeg", "-y"]
    cmd.extend(inputs)

    # Add music if available
    music = _find_music()
    if music:
        cmd.extend(["-i", music])

    cmd.extend([
        "-filter_complex", filter_complex,
        "-map", "[final]",
    ])

    if music:
        cmd.extend([
            "-map", f"{num_images}:a",
            "-af", f"afade=t=in:st=0:d=1,afade=t=out:st={duration-1}:d=1,volume=0.15",
            "-shortest",
        ])

    cmd.extend([
        "-c:v", "libx264",
        "-profile:v", "high",
        "-level:v", "4.1",
        "-pix_fmt", "yuv420p",
        "-r", str(fps),
        "-crf", "23",
        "-preset", "medium",
        "-movflags", "+faststart",
        "-t", str(duration),
        output_path,
    ])

    result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {result.stderr[-500:]}")

    return output_path


def generate_all(image_paths: list[str]) -> dict[str, str]:
    """Generate all video formats."""
    results = {}
    for name in TEMPLATES:
        try:
            path = generate_ad(name, image_paths)
            results[name] = path
        except Exception as e:
            results[name] = f"ERROR: {e}"
    return results
