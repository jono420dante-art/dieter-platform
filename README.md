# DIETER Platform Cloud Deploy

This folder contains:

- `platform-ui` (React/Vite frontend for Vercel)
- `platform-api` (Express API for Render or Railway)

## Local Run

### API

```bash
cd platform/platform-api
npm install
npm run dev
```

Runs on `http://localhost:3000`.

### UI

```bash
cd platform/platform-ui
npm install
cp .env.example .env
# set VITE_API_BASE=http://localhost:3000
npm run dev
```

Runs on `http://localhost:5174` (or next available port).

## Deploy Option 1: Vercel + Render

### 1) Deploy API to Render

1. Create a new **Web Service** in Render.
2. Set Root Directory to `platform/platform-api`.
3. Build command: `npm install`
4. Start command: `npm run start`
5. Add env var:
   - `CORS_ORIGIN` = your Vercel app URL (e.g. `https://dieter-pro.vercel.app`)

After deploy, copy API URL like:
`https://dieter-platform-api.onrender.com`

### 2) Deploy UI to Vercel

1. Import project into Vercel.
2. Set Root Directory to `platform/platform-ui`.
3. Add env var:
   - `VITE_API_BASE` = your Render API URL
4. Deploy.

## Deploy Option 2: Vercel + Railway

1. Deploy `platform/platform-api` to Railway.
2. Set `CORS_ORIGIN` to your Vercel URL.
3. Use Railway public URL as `VITE_API_BASE` in Vercel.

## Health checks

- API health: `GET /api/health`
- UI uses POST calls to:
  - `/api/generate/music`
  - `/api/generate/vocals`
  - `/api/seo/suggest`
  - `/api/director/plan`
  - `/api/suggest/words`
  - `/api/portals/:portalType/publish`
  - `/api/video/from-song`
