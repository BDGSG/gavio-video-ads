FROM python:3.12-slim

# Install system deps: FFmpeg, Node.js 20, Chromium for Remotion
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    curl \
    gnupg \
    chromium \
    fonts-liberation \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Remotion project
COPY remotion/package.json remotion/package-lock.json* remotion/
RUN cd remotion && npm install

COPY remotion/ remotion/

# Install Python deps
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Download Montserrat font
RUN mkdir -p /data/gavio_video_ads/assets/fonts && \
    curl -sL "https://github.com/google/fonts/raw/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf" \
    -o /data/gavio_video_ads/assets/fonts/Montserrat-Bold.ttf && \
    cp /data/gavio_video_ads/assets/fonts/Montserrat-Bold.ttf \
    /data/gavio_video_ads/assets/fonts/Montserrat-Regular.ttf

# Copy Python app
COPY *.py ./

# Create directories
RUN mkdir -p /data/gavio_video_ads/output \
    /data/gavio_video_ads/assets/music \
    /data/gavio_video_ads/assets/images \
    /app/remotion/out

# Chromium for Remotion
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV CHROMIUM_PATH=/usr/bin/chromium

EXPOSE 3857
ENV PORT=3857

HEALTHCHECK --interval=30s --timeout=5s CMD curl -f http://localhost:3857/health || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "3857"]
