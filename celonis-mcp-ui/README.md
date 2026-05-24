# Celonis MCP Studio

Frontend starter for a Celonis MCP UI flow:

1. Google login
2. Choose or add project
3. Choose or add application key
4. Choose or add MCP bot
5. Main MCP page

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

Fill `.env` with Firebase web app config first.

## Security note

This starter stores project data in localStorage for local development only. Do not store real Celonis application keys in browser localStorage for production. Add a backend API and store secrets server-side.
