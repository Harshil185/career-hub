<p align="center">
  <img src="./public/banner.png" alt="CareerHub Banner" />
</p>

# CareerHub API (NestJS + Prisma + PostgreSQL)

Backend REST API powering **CareerHub** with JWT authentication, `USER` / `ADMIN` role-based access control, S3-compatible PDF resume storage, and interactive Swagger documentation.

- **Base URL:** https://career-hub-06f9.onrender.com/
- **Swagger UI:** https://career-hub-06f9.onrender.com/docs
- **Health Check:** https://career-hub-06f9.onrender.com/health

## Core Endpoints

| Module | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **System** | `GET /` | Public | Service metadata & documentation links |
| **System** | `GET /health` | Public | Live PostgreSQL connectivity & uptime check |
| **Auth** | `POST /api/auth/register` | Public | Register a new user account |
| **Auth** | `POST /api/auth/login` | Public | Authenticate and receive JWT Bearer token |
| **Auth** | `GET /api/auth/me` | JWT | Get current authenticated user & `hasResume` flag |
| **Resumes** | `POST /api/resumes` | JWT | Upload PDF resume (max 5 MB) & set active |
| **Resumes** | `GET /api/resumes` | JWT | List user's uploaded resume versions |
| **Resumes** | `PATCH /api/resumes/:id/activate` | JWT | Set a specific resume version as active |
| **Resumes** | `DELETE /api/resumes/:id` | JWT | Delete a resume (blocked if last remaining resume) |
| **Profile** | `GET /api/profile/me` | JWT | Fetch full profile, resumes & optional social links |
| **Profile** | `PATCH /api/profile/me` | JWT | Update bio, headline & optional social links |
| **Public** | `GET /api/public/:username` | Public | Fetch public profile & active resume metadata |
| **Public** | `GET /api/public/:username/resume` | Public | Increment download counter & redirect to PDF |
| **Admin** | `GET /api/admin/stats` | Admin | Platform totals (users, resumes, downloads) |
| **Admin** | `GET /api/admin/users` | Admin | Searchable, paginated user directory |
| **Admin** | `PATCH /api/admin/users/:id/status` | Admin | Suspend or reactivate a user account |
| **Admin** | `DELETE /api/admin/users/:id` | Admin | Delete user & cascade-clean stored PDFs |
| **Admin** | `GET /api/admin/resumes` | Admin | List all uploaded resumes for moderation |
| **Admin** | `DELETE /api/admin/resumes/:id` | Admin | Remove a resume from DB and object storage |

## Environment Variables (`api/.env`)

```env
PORT=3000
DATABASE_URL="postgresql://..."
JWT_SECRET="your_long_random_secret"
FRONTEND_URL="http://localhost:5173"

# S3-Compatible Storage (Supabase Storage / Cloudflare R2 / AWS S3)
# Leave unset locally to use api/uploads/ fallback
S3_BUCKET="resumes"
S3_REGION="ap-south-1"
S3_ENDPOINT="https://<project-ref>.storage.supabase.co/storage/v1/s3"
S3_ACCESS_KEY_ID="your_access_key"
S3_SECRET_ACCESS_KEY="your_secret_key"
S3_PUBLIC_URL="https://<project-ref>.supabase.co/storage/v1/object/public/resumes"
```

## Run Locally

```bash
npm install
npx prisma migrate dev
npm run start:dev
```

## Production Build (Render)

- **Build Command:** `npm install && npx prisma generate && npm run build`
- **Start Command:** `npx prisma migrate deploy && npm run start:prod`