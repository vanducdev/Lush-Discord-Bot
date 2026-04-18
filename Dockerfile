FROM node:20-slim

# Install dependencies for canvas and yt-dlp
RUN apt-get update && apt-get install -y \
    python3 \
    ffmpeg \
    libpango1.0-dev \
    libcairo2-dev \
    libjpeg-dev \
    libgif-dev \
    librsvg2-dev \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Create downloads directory
RUN mkdir downloads

CMD ["node", "src/index.js"]
