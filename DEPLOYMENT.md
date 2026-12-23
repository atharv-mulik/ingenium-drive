# DEPLOYMENT.md — Free-Tier Deployment Guide
**Stack**: Vercel (Frontend) + Render (Backend) + Neon (PostgreSQL) + Upstash (Redis, optional) + Google Gemini (AI)

> **Why backend & database often fail on first deploy**:
> 1. **Wrong DB URL format**: Neon gives `postgresql://user:pass@host/db?sslmode=require`, but Spring Boot JDBC **requires** `jdbc:postgresql://host:5432/db?sslmode=require` with username/password in separate env vars.
> 2. **Redis health check returning 503**: Previously `/actuator/health` tried to ping `localhost:6379` even when Redis wasn't configured. This is now fixed (`REDIS_HEALTH_ENABLED=false` by default).
> 3. **Render 512 MB RAM limit**: `backend.Dockerfile` now includes low-RAM JVM flags (`-XX:MaxRAMPercentage=70.0 -XX:+UseSerialGC`) and dynamic `${PORT}` healthcheck support.
> 4. **Vercel 404 on refresh**: Added `frontend/vercel.json` SPA rewrite rules.

---

## Step 1: Set Up Neon PostgreSQL (Free Tier)

1. Go to `https://neon.tech` and sign up / sign in.
2. Click **Create Project**:
   - Name: `ingenium-drives`
   - Region: choose the region closest to your Render service (e.g., `Singapore (ap-southeast-1)` or `Ohio (us-east-2)`).
   - Postgres version: `16`.
3. In the Neon dashboard, click **Connect** and note the values (toggle **Connection string**):
   - Neon shows something like:
     ```text
     postgresql://neondb_owner:PASSWORD@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```
4. **Convert it into these 3 exact Render environment variables** (do NOT include `user:pass@` inside the URL):
   | Env Var | Value Example |
   |---|---|
   | `SPRING_DATASOURCE_URL` | `jdbc:postgresql://ep-cool-name-123456.us-east-2.aws.neon.tech:5432/neondb?sslmode=require` |
   | `SPRING_DATASOURCE_USERNAME` | `neondb_owner` |
   | `SPRING_DATASOURCE_PASSWORD` | `PASSWORD` (paste exact Neon password) |

5. **Tip**: If using Neon's `-pooler` host, it works too — just keep the `jdbc:postgresql://` prefix and `?sslmode=require`.
6. **You do NOT need to run SQL manually.** Flyway runs `V1__initial_schema.sql` and `V2__seed_data.sql` automatically when the Spring Boot backend starts for the first time.

---

## Step 2: Set Up Upstash Redis (Free Tier — Optional)

You can deploy the backend **without Redis first** (recommended to verify Neon + Render quickly):
- `CACHE_TYPE=simple`
- `REDIS_HEALTH_ENABLED=false`

To enable **Upstash Redis** (free tier):
1. Go to `https://upstash.com` → **Create Database** (Redis, Regional, Free tier).
2. Under **Details → Connect**, copy the **TLS URL** starting with `rediss://`:
   ```text
   rediss://default:<TOKEN>@<HOST>.upstash.io:6379
   ```
3. Set these 4 environment variables on Render:
   | Env Var | Value |
   |---|---|
   | `CACHE_TYPE` | `redis` |
   | `REDIS_HEALTH_ENABLED` | `true` |
   | `SPRING_DATA_REDIS_URL` | `rediss://default:<TOKEN>@<HOST>.upstash.io:6379` |
   | `SPRING_DATA_REDIS_SSL_ENABLED` | `true` |

---

## Step 3: Get Free Google Gemini API Key

1. Go to `https://aistudio.google.com/apikey`.
2. Click **Create API Key** and copy it.
3. On Render set:
   - `AI_PROVIDER=gemini`
   - `AI_API_KEY=<your-gemini-key>`
   - `AI_MODEL=gemini-2.0-flash`

*(Optional)* For **Supabase Storage** (file uploads for RFQ drawings/images):
- Create a free project at `https://supabase.com` → **Storage** → create a **Public** bucket named `ingenium-uploads`.
- Set `STORAGE_PROVIDER=supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=ingenium-uploads`.

*(Optional)* Leave `PAYMENT_PROVIDER=mock` and `EMAIL_PROVIDER=mock` for free testing, or plug in Razorpay Test Mode (`rzp_test_...`) and Gmail App Password / Brevo SMTP later.

---

## Step 4: Deploy Backend on Render (Free Tier Docker)

### Option A: Using `render.yaml` Blueprint (Recommended)
1. Push your latest code (including `render.yaml`, updated `application.yml`, `backend.Dockerfile`, `SecurityConfig.java`, and `frontend/vercel.json`) to GitHub.
2. Go to `https://dashboard.render.com` → **New → Blueprint**.
3. Select your GitHub repository — Render reads [render.yaml](render.yaml) automatically.
4. Fill in the prompted `sync: false` environment variables:
   - `SPRING_DATASOURCE_URL` (from Step 1 — must start with `jdbc:postgresql://`)
   - `SPRING_DATASOURCE_USERNAME`
   - `SPRING_DATASOURCE_PASSWORD`
   - `CORS_ALLOWED_ORIGINS` (e.g. `https://your-app.vercel.app,http://localhost:5173`)
   - `AI_API_KEY` (from Step 3)
   - *(Leave Upstash/Supabase/Razorpay/SMTP blank if not using them yet.)*
5. Click **Apply** and wait for the Docker build & first startup (free tier takes ~3–5 minutes to build Maven + boot Spring Boot).

### Option B: Manual Web Service on Render
1. Render Dashboard → **New → Web Service** → connect your GitHub repo.
2. Configure:
   - **Language / Runtime**: `Docker`
   - **Instance Type**: `Free`
   - **Dockerfile Path**: `infrastructure/docker/backend.Dockerfile`
   - **Docker Context Directory**: `backend`
   - **Health Check Path**: `/actuator/health`
   - **Branch**: `main`
3. Add these **Environment Variables**:
   ```env
   SPRING_DATASOURCE_URL=jdbc:postgresql://<your-neon-host>:5432/<db>?sslmode=require
   SPRING_DATASOURCE_USERNAME=<neon-user>
   SPRING_DATASOURCE_PASSWORD=<neon-password>
   CACHE_TYPE=simple
   REDIS_HEALTH_ENABLED=false
   JWT_SECRET=<random-string-at-least-32-characters-long>
   CORS_ALLOWED_ORIGINS=https://your-app.vercel.app,http://localhost:5173
   AI_PROVIDER=gemini
   AI_API_KEY=<your-gemini-api-key>
   AI_MODEL=gemini-2.0-flash
   STORAGE_PROVIDER=local
   PAYMENT_PROVIDER=mock
   EMAIL_PROVIDER=mock
   ```
   *(If adding Supabase Storage, set `STORAGE_PROVIDER=supabase` plus `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=ingenium-uploads`.)*
4. Click **Create Web Service**.

### Verify Backend + Database Are Working
Once Render shows **Live**, open these URLs in your browser (replace `<your-backend>` with your Render URL):
1. `https://<your-backend>.onrender.com/actuator/health` → must return `{"status":"UP"}`.
2. `https://<your-backend>.onrender.com/api/v1/categories` → must return JSON with `"success":true` and 8 product categories (proves Flyway migrated & seeded Neon!).
3. `https://<your-backend>.onrender.com/swagger-ui.html` → interactive API documentation.

> **Note**: Render Free Tier spins down after 15 minutes of inactivity. The first request after sleep takes ~30–60 seconds to wake up.

---

## Step 5: Deploy / Connect Frontend on Vercel

1. Go to `https://vercel.com` → select your project (or **Add New → Project** from GitHub).
2. Under **Settings → General**:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Under **Settings → Environment Variables**, add:
   ```env
   VITE_API_BASE_URL=https://<your-backend>.onrender.com/api/v1
   ```
   *(Make sure it ends with `/api/v1` and has NO trailing slash.)*
4. Click **Redeploy** (Vercel bakes `VITE_*` variables at **build time**, so changing it requires a redeploy).
5. Copy your exact Vercel URL (e.g. `https://ingenium-drives.vercel.app`) and make sure it is in Render's `CORS_ALLOWED_ORIGINS` (NO trailing slash!).
   - To allow Vercel preview deployments too, you can set:
     `CORS_ALLOWED_ORIGINS=https://ingenium-drives.vercel.app,https://*.vercel.app,http://localhost:5173`

---

## Step 6: Troubleshooting Common Errors

| Symptom | Cause | Fix |
|---|---|---|
| Render fails on startup with `Cannot determine embedded database driver class` or `URL must start with 'jdbc:'` | Used Neon's raw `postgresql://...` URL | Change prefix to `jdbc:postgresql://...` and move username/password to `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` |
| Render fails health check (`503` on `/actuator/health`) | Redis health indicator trying to reach `localhost:6379` | Ensure `REDIS_HEALTH_ENABLED=false` (unless Upstash URL is configured) |
| Render crashes with `Out of Memory` / `Exit status 137` | Default JVM heap exceeds 512 MB free tier | Redeploy with the updated `infrastructure/docker/backend.Dockerfile` (`-XX:MaxRAMPercentage=70.0 -XX:+UseSerialGC`) |
| Render build fails: `Dockerfile not found` | Wrong Docker context or path | Set **Dockerfile Path** = `infrastructure/docker/backend.Dockerfile` and **Docker Context** = `backend` |
| Frontend loads but shows `Network Error` or CORS error in console | Wrong `VITE_API_BASE_URL` or missing origin in `CORS_ALLOWED_ORIGINS` | Check `VITE_API_BASE_URL` ends with `/api/v1` and redeploy Vercel; add exact Vercel URL (no trailing slash) to Render's `CORS_ALLOWED_ORIGINS` |
| Refreshing `/products` or `/admin` on Vercel gives `404` | Missing SPA rewrite | Ensure `frontend/vercel.json` is committed & pushed, then redeploy Vercel |
| Neon connection timeout on first boot | Neon free database was suspended (cold start) | Open Neon dashboard once to wake it up; Flyway now retries 5 times (`connect-retries: 5`) |

---

## Step 7: Pre-Launch Security Checklist
- [ ] Replace/remove default `DemoUserSeeder` accounts (`admin@ingeniumdrives.in`, `sales@ingeniumdrives.in`, `customer@example.com`) and rotate all passwords.
- [ ] Confirm `JWT_SECRET` is a unique random string (≥ 32 chars).
- [ ] Replace demo products/pricing/stock (`is_demo_data = true`) with verified Ingenium Drives data.
- [ ] Keep `SUPABASE_SERVICE_ROLE_KEY`, `AI_API_KEY`, `MAIL_PASSWORD`, and `RAZORPAY_KEY_SECRET` strictly in Render (never in Vercel).
- [ ] Restrict `CORS_ALLOWED_ORIGINS` to your production domain before launching to real users.
