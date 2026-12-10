# shared

TypeScript types/interfaces used by both `client/` and `server/` (e.g. `Employee`,
`Department`, `LeaveRequest`). These must match `docs/erd.md` and
`docs/api-contract.md` exactly — this is what makes it safe to swap mock data for
the real API later without silent shape mismatches.
