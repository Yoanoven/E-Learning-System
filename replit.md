# Sistem Informasi E-Learning

Platform pembelajaran digital untuk sekolah/kampus — mengelola materi, tugas, nilai, dan forum diskusi untuk tiga role: Admin, Guru, dan Siswa.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/elearning run dev` — run the frontend (port 25158)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui
- Backend: Express 5 + express-session (session-based auth)
- DB: PostgreSQL + Drizzle ORM + bcryptjs
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle table definitions (kelas, users, mataPelajaran, kelasMapel, materi, assignments, submissions, forum, notifications)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, admin, guru, siswa, forum, notifications)
- `artifacts/api-server/src/middlewares/auth.ts` — session auth middleware (requireAuth, requireRole)
- `artifacts/elearning/src/` — React frontend
- `artifacts/elearning/src/pages/` — all page components (login, admin-*, guru-*, siswa-*, forum-*)
- `artifacts/elearning/src/components/auth-provider.tsx` — session auth context
- `artifacts/elearning/src/components/layout.tsx` — app layout with sidebar

## Architecture decisions

- Session-based auth via `express-session` stored server-side; cookie sent with each request
- Role-based access control enforced at API middleware level (`requireRole`)
- Three distinct panels (Admin/Guru/Siswa) with different routes and sidebars
- Many-to-many `kelas_mapel` table links kelas to mata pelajaran
- Submissions have UNIQUE constraint on (assignment_id, siswa_id) — one submission per student per assignment
- Passwords hashed with bcryptjs (10 rounds)

## Product

- **Admin**: CRUD users (assign siswa to kelas), CRUD kelas, CRUD mata pelajaran (assign guru + kelas), dashboard stats
- **Guru**: CRUD materi (teks/link/file), CRUD tugas (essay/upload), view & grade student submissions, rekap nilai with CSV export, forum
- **Siswa**: browse materi, submit tugas, view grades + feedback, forum diskusi, notifications

## Test Accounts (password: `password123`)

| Role | Email |
|------|-------|
| Admin | admin@elearning.com |
| Guru 1 | guru1@elearning.com |
| Guru 2 | guru2@elearning.com |
| Siswa 1 | siswa1@elearning.com |
| Siswa 2 | siswa2@elearning.com |
| Siswa 3 | siswa3@elearning.com |

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, always run `pnpm --filter @workspace/api-spec run codegen` before building frontend
- The `guru` routes use `requireRole("admin", "guru")` so admin can also access guru endpoints
- CORS is configured with `credentials: true` — the frontend must send `credentials: 'include'` with all API calls (handled by the custom-fetch in api-client-react)
- Drizzle `$onUpdate` for `updatedAt` only fires on actual Drizzle update calls, not raw SQL

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
