# Free hosted demo

| Part | Service |
|---|---|
| Frontend | Vercel (Hobby) |
| Backend | Render (free web service, sleeps after ~15 min idle) |
| Postgres + pgvector | Supabase (free) |
| Redis | Upstash (free) |
| LLM | Groq (free API key) |

## 1. Supabase (database)
Create a project. Open Connect, choose **Session pooler** (Render's free tier has no IPv6, and the direct host is IPv6 only), and copy the URI. Change the scheme and add `ssl=require` for asyncpg:

```
postgresql+asyncpg://postgres.PROJECTREF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres?ssl=require
```

Do not use the transaction pooler (port 6543). It breaks asyncpg's prepared statements.
The first backend start runs `alembic upgrade head`, which enables the `vector` extension.

## 2. Upstash (Redis)
Create a Redis database and copy the TLS URL (`rediss://default:PASSWORD@HOST:6379`).

## 3. Groq
Create a free API key at https://console.groq.com.

## 4. Render (backend)
New > Blueprint > pick this repo (uses `render.yaml`). Set the secret values:

- `DATABASE_URL`: Supabase string from step 1
- `REDIS_URL`: Upstash URL from step 2
- `GROQ_API_KEY`: key from step 3
- `CORS_ORIGINS`: JSON list with the Vercel URL, e.g. `["https://your-app.vercel.app"]`

Check `https://<service>.onrender.com/health`.

## 5. Vercel (frontend)
Import the repo with root directory `frontend`. Environment variables:

- `NEXT_PUBLIC_API_URL` = `https://<service>.onrender.com/api/v1`
- `NEXT_PUBLIC_DEMO_MODE` = `true` (hides RAG and Documents, which need Ollama embeddings)

Then update `CORS_ORIGINS` on Render with the final Vercel URL.
