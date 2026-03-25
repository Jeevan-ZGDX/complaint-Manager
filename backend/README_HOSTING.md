De-FIR Backend — Hosting Guide

This document contains quick instructions to host the backend (Express) for the De-FIR project.

Prerequisites
- A GitHub account (recommended for many hosts)
- Docker (optional but recommended)
- An account on Render, Fly.io, Railway, Azure, or any container host

Local Docker (test locally)

1. Build the Docker image:

```bash
cd backend
docker build -t de-fir-backend:latest .
```

2. Run the image locally:

```bash
docker run -p 5000:5000 --name de-fir-backend -v "$PWD/uploads":/usr/src/app/uploads -v "$PWD/logs.json":/usr/src/app/logs.json de-fir-backend:latest
```

Visit: http://localhost:5000

Deploy options

Option A — Render (recommended for simplicity)
1. Create a free Render account and connect your GitHub repo.
2. Create a new Web Service and select your backend folder as the root ("backend").
3. Set the build command to `npm install` and start command to `node server.js` (or use Docker by selecting "Dockerfile" option).
4. Set the environment variable `PORT` to `5000` (Render will set it automatically usually).
5. Deploy — Render will build and host your service with a public URL.

Option B — Fly.io (container-based)
1. Install the Fly CLI and sign in: `curl -L https://fly.io/install.sh | sh` (or follow docs).
2. From `backend/` run:

```bash
fly launch --name de-fir-backend
# follow prompts and deploy
```

Option C — Railway (very simple GitHub deploy)
1. Connect your GitHub repo to Railway.
2. Create a new Project -> Deploy from GitHub -> pick `backend` folder.
3. Railway detects `package.json` and will use `npm start` to run.

Option D — Deploy a Docker image to any host (DigitalOcean App Platform, Azure Container Instances, ECS)
1. Build and push image to Docker Hub or Container Registry.
2. Create a service using that image on the provider and expose port 5000.

Notes & Best Practices
- Do not commit `logs.json` or `uploads` to git. They are listed in `.dockerignore`.
- For production, use a proper persistent storage (S3, Azure Blob, etc.) instead of local `uploads/` folder.
- Protect sensitive endpoints — add authentication, rate-limiting, and HTTPS.
- Consider using environment variables for config (e.g., `PORT`, DB urls).

If you tell me which host you prefer (Render, Fly.io, Railway, Azure, DigitalOcean), I can produce exact step-by-step instructions and helper files (render.yaml, fly.toml) and optionally deploy the Docker image for you (if you provide registry credentials).