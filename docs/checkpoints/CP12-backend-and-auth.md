# CP12 — Backend Foundation & Real Auth

**Phase B — backend.** Swap local repositories for Supabase ones, feature by feature. Screens and hooks must not change; if they need to, the repository interface was wrong — fix the interface.

**Goal:** Supabase running locally with base schema; real sign-up / sign-in.

## Read first
- [ADR-0001 Supabase](../adr/0001-supabase-backend.md), [ADR-0006](../adr/0006-frontend-first-local-repositories.md)
- [03 System architecture → Security, Environments](../03-system-architecture.md)
- [05 Database schema → Conventions, Extensions, profiles, RLS helpers](../05-database-schema.md)

## Tasks
1. Supabase CLI; `supabase init`; `supabase start` (Docker Desktop with WSL integration).
2. Migration `0001_base`: extensions, enums, `set_updated_at`, `profiles` + trigger on `auth.users`, RLS.
3. Scripts `db:reset`, `db:types`; generate `database.types.ts`.
4. `src/lib/supabase/client.ts` with `expo-secure-store` storage, auto refresh tied to AppState.
5. `SupabaseAuthRepository`, `SupabaseProfileRepository`; switch them on in `src/lib/repositories.ts`.
6. Phone access to local Supabase via LAN IP or tunnel; document the command in `README.md`.
7. pgTAP: user can read/update only own profile.

## Acceptance criteria
- [ ] Real sign-up creates a profile row; session persists across restarts.
- [ ] Other features still run on local repositories without errors.
- [ ] `supabase test db` passes.
