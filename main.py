"""Gavio Video Ads Generator — FastAPI service with Remotion rendering."""
import os
import httpx
from datetime import datetime
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

import config
from remotion_render import render_composition, render_all, COMPOSITIONS

config.init_directories()

app = FastAPI(
    title="Gavio Video Ads Generator",
    description="Genere des videos publicitaires animees pour le Gavio MagCharge 3-en-1 via Remotion",
    version="2.0.0",
)

# Serve generated videos
if os.path.exists(config.OUTPUT_DIR):
    app.mount("/videos", StaticFiles(directory=config.OUTPUT_DIR), name="videos")

# State
generation_status: dict = {"running": False, "last_run": None, "results": {}, "engine": "remotion"}

TEMPLATES_INFO = {
    "tiktok": {"label": "TikTok / Reels", "resolution": "1080x1920", "duration": "20s"},
    "feed": {"label": "Facebook / Instagram Feed", "resolution": "1080x1080", "duration": "15s"},
    "youtube": {"label": "YouTube Pre-roll", "resolution": "1920x1080", "duration": "15s"},
    "story": {"label": "Story (IG/FB)", "resolution": "1080x1920", "duration": "12s"},
    "hero": {"label": "Hero Website", "resolution": "1920x1080", "duration": "20s"},
}


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "gavio-video-ads",
        "engine": "remotion",
        "version": "2.0.0",
        "templates": list(COMPOSITIONS.keys()),
    }


@app.get("/templates")
async def list_templates():
    return TEMPLATES_INFO


@app.post("/generate/{template_name}")
async def generate_single(template_name: str, background_tasks: BackgroundTasks):
    if template_name not in COMPOSITIONS:
        raise HTTPException(status_code=404, detail=f"Template '{template_name}' not found. Available: {list(COMPOSITIONS.keys())}")
    if generation_status["running"]:
        raise HTTPException(status_code=409, detail="Generation already in progress")

    generation_status["running"] = True
    generation_status["results"][template_name] = {"status": "rendering"}
    background_tasks.add_task(_render_single, template_name)

    return {"message": f"Remotion render '{template_name}' started", "check_status": "/status"}


@app.post("/generate-all")
async def generate_all_endpoint(background_tasks: BackgroundTasks):
    if generation_status["running"]:
        raise HTTPException(status_code=409, detail="Generation already in progress")

    generation_status["running"] = True
    for name in COMPOSITIONS:
        generation_status["results"][name] = {"status": "queued"}
    background_tasks.add_task(_render_all)

    return {"message": "Remotion render of all 5 formats started", "check_status": "/status"}


@app.get("/status")
async def status():
    return generation_status


@app.get("/download/{template_name}")
async def download(template_name: str):
    path = os.path.join(config.OUTPUT_DIR, f"gavio_ad_{template_name}.mp4")
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail=f"Video '{template_name}' not found. Generate it first.")
    return FileResponse(path, media_type="video/mp4", filename=f"gavio_ad_{template_name}.mp4")


@app.get("/list")
async def list_videos():
    if not os.path.exists(config.OUTPUT_DIR):
        return {"videos": []}
    videos = []
    for f in sorted(os.listdir(config.OUTPUT_DIR)):
        if f.endswith(".mp4"):
            path = os.path.join(config.OUTPUT_DIR, f)
            name = f.replace("gavio_ad_", "").replace(".mp4", "")
            videos.append({
                "name": name,
                "file": f,
                "size_mb": round(os.path.getsize(path) / (1024 * 1024), 2),
                "download": f"/download/{name}",
                "template": TEMPLATES_INFO.get(name, {}).get("label", name),
            })
    return {"videos": videos}


@app.post("/save-from-url")
async def save_from_url(body: dict):
    """Download a video from URL and save it permanently."""
    url = body.get("url")
    name = body.get("name")
    if not url or not name:
        raise HTTPException(status_code=400, detail="url and name required")
    output_path = os.path.join(config.OUTPUT_DIR, f"gavio_seedance_{name}.mp4")
    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.get(url)
        if resp.status_code != 200:
            raise HTTPException(status_code=502, detail=f"Failed to download: HTTP {resp.status_code}")
        with open(output_path, "wb") as f:
            f.write(resp.content)
    size_mb = round(os.path.getsize(output_path) / (1024 * 1024), 2)
    return {"saved": output_path, "size_mb": size_mb, "download": f"/download-seedance/{name}"}


@app.get("/download-seedance/{name}")
async def download_seedance(name: str):
    """Download a saved Seedance video."""
    path = os.path.join(config.OUTPUT_DIR, f"gavio_seedance_{name}.mp4")
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail=f"Seedance video '{name}' not found")
    return FileResponse(path, media_type="video/mp4", filename=f"gavio_seedance_{name}.mp4")


async def _render_single(template_name: str):
    try:
        generation_status["results"][template_name] = {"status": "rendering"}
        path = render_composition(template_name)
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


async def _render_all():
    try:
        for name in COMPOSITIONS:
            generation_status["results"][name] = {"status": "rendering"}
            try:
                path = render_composition(name)
                generation_status["results"][name] = {
                    "status": "done",
                    "path": path,
                    "size_mb": round(os.path.getsize(path) / (1024 * 1024), 2),
                }
            except Exception as e:
                generation_status["results"][name] = {"status": "error", "error": str(e)}
    finally:
        generation_status["running"] = False
        generation_status["last_run"] = datetime.now().isoformat()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3857)
