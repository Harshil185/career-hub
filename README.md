<p align="center">
  <img src="./web/public/banner.png" alt="CareerHub Banner" />
</p>

# CareerHub — Resume Vault & Developer Profile Platform

A full-stack **React + NestJS** SaaS platform where developers and job seekers can register, upload and version-manage their PDF resumes (mandatory), attach optional social links (LinkedIn, GitHub, Portfolio, LeetCode), and share one clean public profile URL—complete with a role-protected **Admin Dashboard**.

- **Live Web App:** https://career-hub-hd18.vercel.app/
- **Live API Docs (Swagger):** https://career-hub-06f9.onrender.com/docs
- **API Health Check:** https://career-hub-06f9.onrender.com/health

## Key Features

- **Mandatory Resume Onboarding Gate:** Users must upload at least one PDF resume (max 5 MB, strict MIME validation) before their public profile activates.
- **Versioned Resume Manager:** Upload multiple resume versions, switch the active resume in one click, and track live PDF download counts.
- **Optional Social Links:** Add or edit LinkedIn, GitHub, Portfolio, LeetCode, X, or custom profile links anytime.
- **Public Shareable Profile (`/u/:username`):** Clean public landing card with a direct `/api/public/:username/resume` download link.
- **Role-Based Admin Panel (`/admin`):** Protected `ADMIN` dashboard with platform KPIs, searchable user directory, account suspend/activate controls, and resume moderation.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`web/`)** | React, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, Lucide React |
| **Backend (`api/`)** | NestJS, TypeScript, Passport JWT, bcrypt, `class-validator`, Swagger |
| **Database & ORM** | PostgreSQL (Neon), Prisma |
| **PDF File Storage** | Supabase Storage (S3-compatible via `@aws-sdk/client-s3`) |
| **Deployment** | Vercel (Frontend) + Render (Backend) |

## Monorepo Structure

```text
career-hub/
├── api/                 # NestJS REST API, Prisma schema & Swagger docs
│   ├── prisma/
│   ├── public/          # Logo & banner assets for API/Swagger
│   ├── src/
│   └── README.md
└── web/                 # React + Vite + Tailwind CSS frontend (User + Admin)
    ├── public/          # Favicon logo & OG social preview banner
    ├── src/
    ├── vercel.json
    └── README.md
```

## Quick Start (Local Development)

1. **Clone the repository**

```bash
git clone [https://github.com/Harshil185/career-hub.git](https://github.com/Harshil185/career-hub.git)
cd career-hub
```

2. **Start the Backend (`api/`)** — see [`api/README.md`](./api/README.md) for environment variables:

```bash
cd api
npm install
npx prisma migrate dev
npm run start:dev
```

3. **Start the Frontend (`web/`)** — see [`web/README.md`](./web/README.md) for environment variables:

```bash
cd ../web
npm install
npm run dev
```

## Documentation

- [Backend API Guide (`api/README.md`)](./api/README.md)
- [Frontend Web Guide (`web/README.md`)](./web/README.md)

## Author

**Harshil Dholakiya** — [Portfolio](https://harshil-dholakiya.vercel.app/) · [GitHub](https://github.com/Harshil185) · [LinkedIn](https://www.linkedin.com/in/harshildholakiya)