"""Gavio Video Ads Generator — FastAPI service."""
import os
import asyncio
from datetime import datetime
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

import config
from images import download_images
from video import generate_ad, generate_all, TEMPLATES

config.init_directories()

app = FastAPI(
    title="Gavio Video Ads Generator",
    description="Genere des videos publicitaires pour le Gavio MagCharge 3-en-1",
    version="1.0.0",
)

# Serve generated videos statically
if os.path.exists(config.OUTPUT_DIR):
    app.mount("/videos", StaticFiles(directory=config.OUTPUT_DIR), name="videos")

# State
generation_status: dict = {"running": False, "last_run": None, "results": {}}


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "gavio-video-ads",
        "templates": list(TEMPLATES.keys()),
        "output_dir": config.OUTPUT_DIR,
    }


@app.get("/templates")
async def list_templates():
    """List available video templates."""
    return {
        name: {
            "label": tpl["label"],
            "resolution": f"{tpl['width']}x{tpl['height']}",
            "duration": f"{tpl['duration']}s",
            "fps": tpl["fps"],
        }
        for name, tpl in TEMPLATES.items()
    }


@app.post("/generate/{template_name}")
async def generate_single(template_name: str, background_tasks: BackgroundTasks):
    """Generate a single video ad for a specific template."""
    if template_name not in TEMPLATES:
        raise HTTPException(status_code=404, detail=f"Template '{template_name}' not found. Available: {list(TEMPLATES.keys())}")

    if generation_status["running"]:
        raise HTTPException(status_code=409, detail="Generation already in progress")

    generation_status["running"] = True
    background_tasks.add_task(_generate_single_task, template_name)

    return {
        "message": f"Generation '{template_name}' started",
        "template": TEMPLATES[template_name]["label"],
        "check_status": "/status",
    }


@app.post("/generate-all")
async def generate_all_endpoint(background_tasks: BackgroundTasks):
    """Generate ALL video formats (TikTok, Feed, YouTube, Story, Hero)."""
    if generation_status["running"]:
        raise HTTPException(status_code=409, detail="Generation already in progress")

    generation_status["running"] = True
    background_tasks.add_task(_generate_all_task)

    return {
        "message": "Generation of all 5 formats started",
        "templates": list(TEMPLATES.keys()),
        "check_status": "/status",
    }


@app.get("/status")
async def status():
    """Check generation status."""
    return generation_status


@app.get("/download/{template_name}")
async def download(template_name: str):
    """Download a generated video."""
    path = os.path.join(config.OUTPUT_DIR, f"gavio_ad_{template_name}.mp4")
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail=f"Video '{template_name}' not found. Generate it first.")
    return FileResponse(
        path,
        media_type="video/mp4",
        filename=f"gavio_ad_{template_name}.mp4",
    )


@app.get("/list")
async def list_videos():
    """List all generated videos."""
    if not os.path.exists(config.OUTPUT_DIR):
        return {"videos": []}

    videos = []
    for f in sorted(os.listdir(config.OUTPUT_DIR)):
        if f.endswith(".mp4"):
            path = os.path.join(config.OUTPUT_DIR, f)
            size_mb = os.path.getsize(path) / (1024 * 1024)
            name = f.replace("gavio_ad_", "").replace(".mp4", "")
            videos.append({
                "name": name,
                "file": f,
                "size_mb": round(size_mb, 2),
                "download": f"/download/{name}",
                "template": TEMPLATES.get(name, {}).get("label", name),
            })
    return {"videos": videos}


# Background tasks
async def _generate_single_task(template_name: str):
    try:
        images = await download_images()
        path = generate_ad(template_name, images)
        generation_status["results"][template_name] = {
            "status": "done",
            "path": path,
            "size_mb": round(os.path.getsize(path) / (1024 * 1024), 2),
        }
    except Exception as e:
        generation_status["results"][template_name] = {"status": "error", "error": str(e)}
    finally:
        generation_status["running"] = False
        generation_status["last_run"] = datetime.now().isoformat()


async def _generate_all_task():
    try:
        images = await download_images()
        results = generate_all(images)
        for name, path in results.items():
            if path.startswith("ERROR"):
                generation_status["results"][name] = {"status": "error", "error": path}
            else:
                generation_status["results"][name] = {
                    "status": "done",
                    "path": path,
                    "size_mb": round(os.path.getsize(path) / (1024 * 1024), 2),
                }
    except Exception as e:
        generation_status["results"]["_global"] = {"status": "error", "error": str(e)}
    finally:
        generation_status["running"] = False
        generation_status["last_run"] = datetime.now().isoformat()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3857)
