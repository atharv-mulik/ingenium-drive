# Ingenium Drives — Industrial E-Commerce & Engineering Platform

A modern full-stack industrial e-commerce, B2B quotation (RFQ), Smart Drive Configurator, and engineering portal built for **Ingenium Drives** (MIDC Bhosari, Pune, Maharashtra, India).

> **Data Integrity Notice**: Company identity, contact details, and core product families (`S38`, `S44`, `S58` planetary gearboxes, brushed & BLDC motors, geared motors, robot kits, batteries, electronics) reflect verified information from `ingeniumdrives.in`. Demonstration prices, stock quantities, and project templates are clearly labelled as **Demo / Indicative** and can be replaced directly from the Admin Dashboard.

## Core Modules
1. **Corporate & Engineering Website** — Responsive homepage, About Us, Custom Drive Solutions, Industries Served, Technical Resource Centre, FAQ, and Contact.
2. **Dynamic Product Catalogue** — Search, category filtering, series (`S38`/`S44`/`S58`), motor type, voltage, sorting, pagination, variants, and configurable specifications.
3. **E-Commerce Module** — Persistent shopping cart, stock validation, checkout, GST calculation, order history, and a mock/Razorpay-ready payment gateway abstraction with HMAC webhook verification.
4. **B2B RFQ & Quotation Management** — RFQ submission with drawing/document uploads, status pipeline (`NEW → UNDER_REVIEW → IN_PROGRESS → QUOTATION_SENT → ACCEPTED/REJECTED → CLOSED`), audit history, admin quotation builder, and customer accept/reject workflow.
5. **Smart Drive Configurator** — Structured engineering requirement intake routed to the Pune engineering team (no unverified sizing claims).
6. **Customer Portal (`/account`)** — Order history, RFQ tracking, quotation review, and saved products.
7. **Admin Dashboard (`/admin`)** — Real database-computed metrics, product & inventory table, order status workflow, RFQ/quotation management, and user management protected by backend RBAC.
8. **AI Product Assistant** — Floating assistant grounded strictly in the live product database (provider-independent interface; safe mock mode in development).

## Technology Stack
- **Frontend**: React 18, TypeScript (strict), Vite, Tailwind CSS, Framer Motion, React Router v6, TanStack Query, Zustand, React Hook Form, Zod, Axios, Lucide React, Vitest.
- **Backend**: Java 21, Spring Boot 3.4, Spring Web, Spring Data JPA, Spring Security (JWT + RBAC), Spring Validation, Spring Mail, Spring Boot Actuator, Springdoc OpenAPI, Maven.
- **Database & Cache**: PostgreSQL 16, Redis 7, Flyway migrations (`V1__initial_schema.sql`, `V2__seed_data.sql`).
- **Infrastructure**: Docker & Docker Compose, Nginx.

## Quick Links
- Local development setup: [PROJECT_START.md](PROJECT_START.md)
- Production deployment manual: [DEPLOYMENT.md](DEPLOYMENT.md)
- Environment template: [.env.example](.env.example)

## Testing
- **Frontend**: `cd frontend && npm run test` and `npm run build`
- **Backend**: `cd backend && mvn test` (uses H2 PostgreSQL-compatibility mode via `application-test.yml`)
