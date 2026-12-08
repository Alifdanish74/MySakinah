# PERBEKAS

The PERBEKAS application module is a Next.js app mounted at `/perbekas`.

## Development

From the monorepo root:

```bash
npm run dev:perbekas
```

The local app runs at `http://localhost:3008/perbekas`.

## Application and Admin Dashboard

One application may contain the PERBEKAS member, up to one spouse, and any number of children. Children have no age limit. The yearly fee is calculated as RM15 per participant, and each participant is saved as a separate Admin Dashboard record linked by an application reference.

Apply `apps/admin/supabase/migrations/20261206214300_add_perbekas_module.sql` to register the module in Supabase. Super admins see it automatically; scoped admins need a PERBEKAS module role.

Production form submissions are sent to the Admin Dashboard through
`https://www.mysakinahpro.com.my/admin/api/submissions`. For local development,
set `ADMIN_API_URL="http://localhost:3005"` in `.env.local`.
