# Task Manager (Nuxt)

A small server-rendered task manager: sign up, sign in, and keep a private list
of tasks you can add, complete and delete.

- [Nuxt 4](https://nuxt.com) with TypeScript; pages in `app/pages`, JSON API in `server/api`.
- Auth: [nuxt-auth-utils](https://github.com/atinux/nuxt-auth-utils). Passwords are hashed
  with scrypt, the session lives in a sealed HTTP-only cookie.
- Database: SQLite through [NuxtHub](https://hub.nuxt.com) and Drizzle ORM. Locally it is a
  file in `.data/`, in production it is [Turso](https://turso.tech).
- Sign-in is rate limited per email: 5 failed attempts per 10 minutes, then `429`.
  The counter lives in server memory (`server/utils/sign-in-rate-limit.ts`).

The tasks page (`/`) is rendered on the server with data from `GET /api/tasks`.

| Route | |
| --- | --- |
| `GET /api/health` | `{"status":"ok"}`, no database, no auth |
| `POST /api/auth/sign-up`, `POST /api/auth/sign-in` | `{ email, password }`, sets the session cookie |
| `DELETE /api/_auth/session` | sign out (provided by nuxt-auth-utils) |
| `GET /api/tasks`, `POST /api/tasks` | list / create (`{ title }`) |
| `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id` | update (`{ completed }`) / delete |

## Run locally

Requires Node.js 24 (or 22.22+). No account, service or container is needed.

```bash
npm install
cp .env.example .env   # development secret for the session cookie
npm run dev            # http://localhost:3000
```

Production build:

```bash
npm install
cp .env.example .env
npm run build
PORT=3000 NODE_ENV=production node --env-file=.env .output/server/index.mjs
```

`npm run build` creates `.data/db/sqlite.db` and applies the migrations in
`server/db/migrations`. After changing `server/db/schema.ts`, run `npx nuxt db generate`.

## Deployment (Vercel)

The app is meant for [Vercel](https://nuxt.com/deploy/vercel). Nuxt needs no adapter or
`vercel.json` there: when the build runs on Vercel, Nitro selects its `vercel` preset by
itself and emits the Build Output API format. Anywhere else the same `npm run build`
produces the Node server used above.

1. Import the repository in Vercel (framework preset: Nuxt).
2. Add a Turso database and set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` for the
   project. NuxtHub connects to it and applies the migrations during the build.
3. Set `NUXT_APP_SECRET` to a random value: `openssl rand -base64 32`.

On Vercel the sign-in rate limit is counted per function instance, since it is kept in memory.
