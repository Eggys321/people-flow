# PeopleFlow

An HR SaaS platform for small-to-mid-size companies — employee management,
recruitment, leave, and billing in one place. Multi-tenant: each company runs
its own isolated organization.

## Stack

- **Frontend:** React 19 + TypeScript (Vite), Tailwind CSS v4
- **Routing:** React Router v7
- **State:** Zustand (session) + TanStack Query (server state)
- **Validation:** Zod
- **Backend:** Node + Express + TypeScript, MongoDB (via Mongoose) — in progress
- **Payments:** Paystack (real, test mode) for subscription checkout

This is a monorepo with three npm workspaces:

```
people-flow/
├── client/     React frontend
├── server/     Express API (payments route is live; the rest is still mock-backed)
└── shared/     TypeScript types shared by client and server
```

## Status

The frontend is being built first against a mock data layer, with the backend
following once the UI and API shapes are stable.

**Built so far:**
- Auth — sign up, email verification, login, forgot password
- Onboarding — a 4-step wizard (organisation → company details → plan & payment → invite team)
- Dashboard (owner/hr_admin) — stats, quick actions, activity feed, notifications,
  global search, user menu
- A placeholder home screen for the `employee` role, pending its own design

Payments are real end-to-end (Paystack test mode via `server/`); everything
else currently runs on a mock data layer (`client/src/mocks`, persisted to
`localStorage`) so the UI can be built and demoed before the real API exists.

## Getting started

Requires Node 20+.

```bash
npm install
```

### Frontend only (current default — backend isn't needed for most flows)

```bash
npm run dev:client
```

Opens at `http://localhost:5173`. Use the demo accounts shown on the login
page to try each role (owner / hr_admin / employee) without signing up.

### With the backend (needed for the plan & payment step of onboarding)

```bash
cp server/.env.example server/.env
# fill in PAYSTACK_SECRET_KEY (test key) in server/.env
npm run dev
```

Runs both the client and server together.

## Deployment

- The **client** deploys as a static Vite build — see `client/vercel.json` for
  the Vercel build/rewrite config. In the Vercel project's settings, **Root
  Directory** must be set to `client`, and **"Include files outside the root
  directory in the Build Step"** must be enabled (the build needs the sibling
  `shared/` workspace package and the root lockfile).
- The **server** needs its own host that can run a persistent Node process
  (Vercel's serverless model doesn't fit it as-is). Once deployed, set
  `VITE_API_URL` in the client's environment to point at it.
- Mock data lives in each visitor's browser `localStorage` — it is not shared
  across devices or users until the real backend replaces it.
