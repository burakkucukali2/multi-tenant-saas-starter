# Production SaaS Starter

Multi-tenant B2B SaaS foundation built with **Next.js 16**, **Supabase**, **Stripe**, and **Resend**.

## Features

- Workspace-based multi-tenancy with invites and RBAC
- Stripe subscriptions, usage metering, promo codes, referrals, enterprise deals
- Platform admin console (users, workspaces, billing, audit logs)
- Email/password + OAuth, 2FA, password reset
- Internationalization (en, tr, ru, de) with localized routes
- Recharts dashboard components

## Documentation

**Full platform guide:** [docs/PLATFORM.md](./docs/PLATFORM.md)

**Developer rules:** [CLAUDE.md](./CLAUDE.md)

**Database setup:** [supabase/migrations/schema/README.md](./supabase/migrations/schema/README.md)

## Quick start

```bash
npm install
cp .env.example .env.local
# Configure Supabase, Stripe, Resend (see docs/PLATFORM.md)
npm run db:migrate
npm run sync:plans
npm run dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run test` | Run Jest unit tests |
| `npm run db:migrate` | Apply database schema |
| `npm run sync:plans` | Sync plans to Stripe |

## License

Private — see repository settings.
