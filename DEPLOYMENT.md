# DEPLOYMENT.md — Free-Tier & Production Deployment Manual

This guide covers deploying the **Ingenium Drives** full-stack platform using your chosen **free-tier APIs and services** (and upgrading cleanly to paid/live tiers when ready).

---

## 1. Architecture & Free-Tier Stack
| Layer | Recommended Free Tier | Env Flag |
|---|---|---|
| **Frontend** | Vercel / Netlify / Cloudflare Pages (free) | `VITE_API_BASE_URL` |
| **Backend** | Render / Railway / Fly.io (free/hobby container) | `SPRING_PROFILES_ACTIVE=prod` |
| **Database** | Supabase PostgreSQL or Neon PostgreSQL (free tier) | `SPRING_DATASOURCE_URL` |
| **Cache (optional)** | Upstash Redis (free tier) or in-memory `simple` | `CACHE_TYPE=simple\|redis` |
| **AI Assistant** | Google AI Studio — **Gemini Free Tier** (`gemini-2.0-flash`) | `AI_PROVIDER=gemini` |
| **File Storage** | **Supabase Storage** (free tier) | `STORAGE_PROVIDER=supabase` |
| **Payment Gateway** | **Razorpay Test Mode** (`rzp_test_...`, free) | `PAYMENT_PROVIDER=razorpay` |
| **Email** | **Gmail App Password SMTP** or **Brevo SMTP** (free) | `EMAIL_PROVIDER=smtp` |

> **Safe fallback**: Leaving any external API key blank keeps that integration in safe local/mock mode without crashing the backend.

---

## 2. Step-by-Step Free Service Setup

### A. Supabase (PostgreSQL + File Storage)
1. Create a free project at `https://supabase.com`.
2. **Storage Bucket**: Go to **Storage → New Bucket** → create `ingenium-uploads`.
   - Mark **Public** for direct product/RFQ image links (keep **Private** and switch to signed URLs before storing confidential customer CAD files in production).
3. Copy your keys from **Project Settings → API**:
   - `SUPABASE_URL` (`https://<project-ref>.supabase.co`)
   - `SUPABASE_SERVICE_ROLE_KEY` (keep strictly server-side — **never** expose in frontend!)
4. *(Optional)* Use Supabase's PostgreSQL connection string (**Project Settings → Database → Connection string**) for `SPRING_DATASOURCE_URL`.

### B. Google Gemini (AI Product Assistant)
1. Get a free API key at `https://aistudio.google.com/apikey`.
2. Set `AI_PROVIDER=gemini`, `AI_API_KEY=<your-key>`, and `AI_MODEL=gemini-2.0-flash`.
3. Answers are automatically grounded in your live product database via `AiAssistantController`.

### C. Razorpay (Free Test Mode → Live)
1. Create a free account at `https://razorpay.com`.
2. In **Test Mode**, go to **Account & Settings → API Keys → Generate Test Key**.
3. Set:
   - `PAYMENT_PROVIDER=razorpay`
   - `RAZORPAY_KEY_ID=rzp_test_xxxxxxxx`
   - `RAZORPAY_KEY_SECRET=<your-test-secret>`
   - `RAZORPAY_WEBHOOK_SECRET=<your-webhook-secret>`
4. Configure webhook URL: `https://<your-backend-url>/api/v1/payments/webhook`.
   - Endpoints exposed: `POST /api/v1/payments/create-order`, `POST /api/v1/payments/verify`, `POST /api/v1/payments/webhook`.
5. When going live, swap `rzp_test_...` for `rzp_live_...` keys.

### D. Email (Gmail App Password or Brevo Free SMTP)
- **Gmail (free)**:
  1. Enable 2-Step Verification on your Google account.
  2. Create a 16-character **App Password** for "Mail".
  3. Set `EMAIL_PROVIDER=smtp`, `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`.
- **Brevo (free, 300 emails/day)**:
  - Set `MAIL_HOST=smtp-relay.brevo.com`, `MAIL_PORT=587`, plus your Brevo SMTP login & key.

---

## 3. Environment Variables Reference
Never commit `.env` or secrets to Git. Set these in your hosting dashboard:

```env
SPRING_PROFILES_ACTIVE=prod
SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:5432/<db>?sslmode=require
SPRING_DATASOURCE_USERNAME=<user>
SPRING_DATASOURCE_PASSWORD=<strong-password>

# Cache (use 'simple' if skipping Redis on free tier, or 'redis' with Upstash)
CACHE_TYPE=simple
SPRING_DATA_REDIS_HOST=localhost
SPRING_DATA_REDIS_PORT=6379

# Security (generate a random 32+ character string)
JWT_SECRET=<random-256-bit-or-longer-secret>
JWT_EXPIRATION_MS=86400000
CORS_ALLOWED_ORIGINS=https://ingeniumdrives.in,https://www.ingeniumdrives.in

# AI — Google Gemini (free tier)
AI_PROVIDER=gemini
AI_API_KEY=<your-gemini-api-key>
AI_MODEL=gemini-2.0-flash

# File Storage — Supabase Storage (free tier)
STORAGE_PROVIDER=supabase
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
SUPABASE_STORAGE_BUCKET=ingenium-uploads

# Payment — Razorpay Test Mode (switch to rzp_live_ for production)
PAYMENT_PROVIDER=razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=<your-razorpay-secret>
RAZORPAY_WEBHOOK_SECRET=<your-webhook-secret>

# Email — Gmail App Password or Brevo SMTP
EMAIL_PROVIDER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=<your-email>
MAIL_PASSWORD=<your-app-password-or-smtp-key>
MAIL_FROM=<your-sender-email>

# Frontend build variable
VITE_API_BASE_URL=https://api.ingeniumdrives.in/api/v1
```

---

## 4. Deploy Backend & Frontend

### Option A: Docker (Any VM / Render / Railway)
```bash
# Build backend image
docker build -f infrastructure/docker/backend.Dockerfile -t ingenium-drives-backend:1.0.0 ./backend

# Build frontend image
docker build -f infrastructure/docker/frontend.Dockerfile \
  --build-arg VITE_API_BASE_URL=https://api.ingeniumdrives.in/api/v1 \
  -t ingenium-drives-frontend:1.0.0 ./frontend
```

For single-VM deployment with Docker Compose:
```bash
docker compose up -d --build
```

### Option B: Vercel (Frontend) + Render (Backend)
- **Frontend (Vercel / Netlify)**:
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Env Var: `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api/v1`
  - Add SPA rewrite (`/* → /index.html` status `200`).
- **Backend (Render Web Service — Docker)**:
  - Dockerfile Path: `infrastructure/docker/backend.Dockerfile`
  - Docker Context: `backend`
  - Add all backend env vars from Section 3.
  - Health check path: `/actuator/health`.

---

## 5. Database Migrations & Demo Data Cleanup
1. Flyway automatically executes `V1__initial_schema.sql` and `V2__seed_data.sql` on first startup.
2. Before public launch:
   - Remove or disable `DemoUserSeeder` accounts (`admin@ingeniumdrives.in`, `sales@ingeniumdrives.in`, `customer@example.com`) and rotate all passwords.
   - Replace demo products, prices, stock counts, and placeholder resource links (`is_demo_data = true`) with verified Ingenium Drives data.

---

## 6. Security & Launch Checklist
- [ ] `JWT_SECRET` replaced with a unique 32+ character secret.
- [ ] `CORS_ALLOWED_ORIGINS` restricted strictly to your production domain(s).
- [ ] `SUPABASE_SERVICE_ROLE_KEY`, `AI_API_KEY`, `MAIL_PASSWORD`, and `RAZORPAY_KEY_SECRET` stored ONLY in backend env vars (never in frontend).
- [ ] Default demo accounts removed or passwords rotated.
- [ ] HTTPS/TLS enabled on both frontend and backend domains.
- [ ] `/actuator/health` monitored for uptime; stack traces remain disabled (`include-stacktrace: never`).
- [ ] Switch `PAYMENT_PROVIDER=razorpay` from `rzp_test_` to `rzp_live_` before accepting real customer payments.
