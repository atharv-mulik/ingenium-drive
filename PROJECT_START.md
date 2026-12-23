# PROJECT_START.md — Developer Quickstart Guide

Follow these steps to run the **Ingenium Drives** full-stack platform locally from scratch.

## 1. Prerequisites
- **Node.js**: 20+ (verified locally: `v22.16.0`) and **npm** 10+
- **Java**: JDK 21 (verified locally: `21.0.2`)
- **Maven**: 3.9+ (verified locally: `3.9.11`)
- **Docker Desktop** (recommended for PostgreSQL 16 & Redis 7)

## 2. Folder Structure
```
ingenium-drives/
├── frontend/                   # React + TypeScript + Vite SPA
├── backend/                    # Spring Boot 3 + Java 21 REST API
├── infrastructure/docker/      # Dockerfiles for backend & frontend
├── docker-compose.yml          # Full local stack
├── .env.example                # Environment variable template
├── README.md
├── PROJECT_START.md
└── DEPLOYMENT.md
```

## 3. Environment Setup
```powershell
Copy-Item .env.example .env
```
Review `.env` and adjust passwords or ports if needed. Default development values run safely with mock email, mock payment (`MOCK_RAZORPAY`), local file storage (`./uploads`), and mock AI assistant.

## 4. Start PostgreSQL & Redis (via Docker)
```powershell
docker compose up -d postgres redis
```
Verify both containers are healthy:
```powershell
docker compose ps
```

## 5. Start the Backend API
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
cd backend
mvn spring-boot:run
```
Flyway automatically executes `V1__initial_schema.sql` and `V2__seed_data.sql` on startup. `DemoUserSeeder` inserts BCrypt-hashed demo accounts if they do not exist.

- **API Base URL**: `http://localhost:8080/api/v1`
- **Swagger / OpenAPI UI**: `http://localhost:8080/swagger-ui.html`
- **Health Check**: `http://localhost:8080/actuator/health`

## 6. Start the Frontend
In a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
- **Frontend URL**: `http://localhost:5173`

Vite proxies `/api` requests directly to `http://localhost:8080`.

## 7. Run Everything via Docker Compose (Alternative)
```powershell
docker compose up --build
```
- Frontend: `http://localhost`
- Backend: `http://localhost:8080`

## 8. Development Demo Accounts
These accounts are seeded automatically on backend startup (remove/rotate before production):

| Role | Email | Password |
|---|---|---|
| Super Admin / Admin | `admin@ingeniumdrives.in` | `Admin@12345` |
| Sales Engineering | `sales@ingeniumdrives.in` | `Sales@12345` |
| Customer | `customer@example.com` | `Customer@12345` |

## 9. Test & Build Commands
**Frontend**
```powershell
cd frontend
npm run lint
npm run test
npm run build
```

**Backend**
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
cd backend
mvn test
mvn clean package -DskipTests
```

## 10. Troubleshooting
- **JDK PKIX / SSL certificate error when downloading Maven dependencies**: If behind an HTTPS proxy or TLS inspector, import the root CA certificate into JDK 21's `cacerts` truststore or build inside Docker.
- **Database connection refused**: Ensure PostgreSQL is running on `localhost:5432` and credentials match `.env`.
- **CORS errors in browser**: Confirm `CORS_ALLOWED_ORIGINS` includes `http://localhost:5173`.
- **External integrations pending credentials**: SMTP email, Razorpay payments, S3/Cloudinary storage, and live LLM AI provider default to safe development/mock adapters until credentials are added to `.env`.
