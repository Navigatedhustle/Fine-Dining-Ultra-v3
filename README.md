# Fine Dining Coach – Full React (Typesafe for Render)

This build fixes TS7006 ("implicit any") by typing all event handlers.
Deploy on Render as a Docker Web Service.

## Deploy
- Push to GitHub → Render → New → Web Service → Docker.
- No build command needed; Dockerfile handles it.

## Local
npm install
npm run dev
npm run build
