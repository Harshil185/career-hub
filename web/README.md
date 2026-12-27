<p align="center">
  <img src="./public/banner.png" alt="CareerHub Banner" />
</p>

# CareerHub Web (React + TypeScript + Vite + Tailwind CSS)

Responsive web application for **CareerHub**, providing user authentication, mandatory PDF resume onboarding, optional social profile management, shareable public profile pages, and a role-protected Admin Dashboard.

- **Live App:** https://career-hub-hd18.vercel.app/

## Pages & Routes

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/login` | Public | User & Admin sign-in |
| `/register` | Public | Account creation with custom public username |
| `/dashboard` | Authenticated | Mandatory resume upload gate, version manager & optional social links |
| `/u/:username` | Public | Shareable public profile card + tracked PDF resume download |
| `/admin` | Admin Only | KPI overview, searchable user table, suspend/delete & resume moderation |

## Environment Variables (`web/.env.local`)

```env
VITE_API_URL=http://localhost:3000/api
```

In production (Vercel), set:

```env
VITE_API_URL=[https://career-hub-06f9.onrender.com/api](https://career-hub-06f9.onrender.com/api)
```

## Run Locally

```bash
npm install
npm run dev
```

## Production Build (Vercel)

```bash
npm run build
npm run preview
```

SPA routing rewrites are handled automatically by `web/vercel.json`.