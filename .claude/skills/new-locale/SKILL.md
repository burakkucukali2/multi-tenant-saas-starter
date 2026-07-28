---
name: new-locale
description: Onboard a new language/locale into this Next.js SaaS application — updates routing, translations, email templates, locale types, database seed data, and creates the required migration. Use when adding any new language to the platform.
---

# new-locale

You are adding a new supported language to this production Next.js SaaS application.
This skill is your single source of truth. Complete every step — skipping any step
will cause runtime errors or missing content for users of the new language.

## Input Variables

Before starting, determine:

| Variable | Example | Description |
|----------|---------|-------------|
| `CODE` | `fr` | ISO 639-1 two-letter locale code |
| `LABEL` | `Français` | Native-language display label |
| `COUNTRY` | `FR` | ISO 3166-1 alpha-2 country code (for flag icon) |
| `SORT_ORDER` | `4` | Position in locale list (check existing `project_locales` rows) |

---

## Step 1 — Translation File

Create `messages/{CODE}.json`.

1. Copy `messages/en.json` as the structural template.
2. Translate **every single value** into the target language. All top-level namespaces:
   `admin`, `auth`, `common`, `cta`, `dashboard`, `email`, `errors`, `features`,
   `footer`, `hero`, `invite`, `language`, `legal`, `metadata`, `nav`, `pricing`,
   `settings`, `sidebar`, `socialProof`, `workspaces`.
3. The `email` namespace is critical — it powers Resend transactional emails.
4. Preserve all `{placeholder}` tokens exactly as-is.
5. Do NOT change any JSON keys — only values.

---

## Step 2 — i18n Routing (`i18n/routing.ts`)

Add the new locale code to the `locales` array and add a transliterated URL path for
every pathname entry.

```typescript
// i18n/routing.ts
export const routing = defineRouting({
  locales: ["en", "tr", "ru", "de", "{CODE}"],  // ← add here
  ...
  pathnames: {
    "/login": {
      en: "/login",
      tr: "/giris-yap",
      // ... existing ...
      {CODE}: "/{transliterated-path}",  // ← add to EVERY pathname entry
    },
    // repeat for ALL pathname entries
  },
});
```

**Rules:**
- Transliterated paths must be lowercase, kebab-case, ASCII-only.
- Every pathname object in the file MUST have the new locale key.
- Paths that are the same for all locales (e.g. `/workspaces/[slug]`) use a plain
  string — these need no change.

---

## Step 3 — i18n Request Validator (`i18n/request.ts`)

Update the type assertion in the locale guard:

```typescript
// Before:
if (!locale || !routing.locales.includes(locale as "en" | "tr" | "ru" | "de")) {

// After:
if (!locale || !routing.locales.includes(locale as "en" | "tr" | "ru" | "de" | "{CODE}")) {
```

---

## Step 4 — App Locale Config (`src/lib/i18n/locale.ts`)

Three changes in this file:

### 4a. `APP_LOCALES` array
```typescript
export const APP_LOCALES = ["en", "tr", "ru", "de", "{CODE}"] as const;
```

### 4b. `LOCALE_CONFIG` record
```typescript
export const LOCALE_CONFIG: Record<AppLocale, { countryCode: string; label: string }> = {
  // ... existing entries ...
  {CODE}: { countryCode: "{COUNTRY}", label: "{LABEL}" },
};
```

### 4c. `LOCALIZED_PATHS` — add the new locale key to every path entry
Same rule as Step 2 — every object in `LOCALIZED_PATHS` must include the new code.

---

## Step 5 — Root Layout Locale Guard (`src/app/[locale]/layout.tsx`)

Update the type assertion:

```typescript
// Before:
if (!routing.locales.includes(locale as "en" | "tr" | "ru" | "de")) {

// After:
if (!routing.locales.includes(locale as "en" | "tr" | "ru" | "de" | "{CODE}")) {
```

---

## Step 6 — Email Templates (`src/lib/email/resend.ts`)

Add the new locale to the `EMAIL_MESSAGES` map:

```typescript
import {CODE}Messages from "@/messages/{CODE}.json";

const EMAIL_MESSAGES = {
  en: enMessages.email,
  tr: trMessages.email,
  // ... existing ...
  {CODE}: {CODE}Messages.email,
} as const;
```

This enables localized invite, password reset, OTP, and verification emails.

---

## Step 7 — Database Seeds (schema-first)

This project uses **schema-first** SQL under `supabase/migrations/schema/` — not timestamp-named migration files. Read `.claude/skills/db-migration/SKILL.md` before editing.

### 7a. Register locale in `seeds/project_locales.sql`

Append a row to the existing `INSERT`:

```sql
  ('{CODE}', '{LABEL}', false, {SORT_ORDER})
```

Keep `ON CONFLICT (code) DO NOTHING` on the statement.

### 7b. Seed legal document placeholders in `seeds/legal_documents.sql`

Append placeholder rows for the new locale (terms + privacy), using `ON CONFLICT (type, locale) DO NOTHING`.

### 7c. Backfill plan i18n JSONB columns

Add an idempotent `UPDATE` block at the end of `seeds/plans.sql` (or run once via SQL Editor after deploy):

```sql
UPDATE public.plans
SET
  name_i18n = COALESCE(name_i18n, '{}'::jsonb)
    || jsonb_build_object('{CODE}', COALESCE(name_i18n ->> 'en', name)),
  description_i18n = COALESCE(description_i18n, '{}'::jsonb)
    || jsonb_build_object('{CODE}', COALESCE(description_i18n ->> 'en', description))
WHERE
  (name_i18n IS NULL OR name_i18n ->> '{CODE}' IS NULL);
```

**Rules:**
- Use `ON CONFLICT ... DO NOTHING` in seed files — re-application must be safe.
- Never modify applied SQL in place on production without a deliberate re-run plan; edit the canonical schema seed file for new environments.
- After changing seeds, run only the new/changed statements in SQL Editor, or `npm run db:migrate` on a fresh database.

---

## Step 8 — Verify & Build

Run these commands to confirm nothing is broken:

```bash
# 1. TypeScript type-check
npx tsc --noEmit

# 2. Run full test suite
npm run test

# 3. Dev server smoke test
npm run dev
# → Visit /{CODE}/login and verify the page renders
# → Switch language via the language selector dropdown
```

---

## File Change Checklist

Use this checklist to verify completeness. Every item is mandatory.

- [ ] `messages/{CODE}.json` — full translation file created
- [ ] `i18n/routing.ts` — locale added to `locales` array + all `pathnames` entries
- [ ] `i18n/request.ts` — locale added to type assertion
- [ ] `src/lib/i18n/locale.ts` — `APP_LOCALES`, `LOCALE_CONFIG`, and `LOCALIZED_PATHS` updated
- [ ] `src/app/[locale]/layout.tsx` — locale added to type assertion
- [ ] `src/lib/email/resend.ts` — import + `EMAIL_MESSAGES` entry added
- [ ] `supabase/migrations/schema/seeds/project_locales.sql` — new locale row
- [ ] `supabase/migrations/schema/seeds/legal_documents.sql` — terms + privacy placeholders
- [ ] `supabase/migrations/schema/seeds/plans.sql` (or one-off SQL) — plan i18n JSONB backfill
- [ ] `npx tsc --noEmit` passes (no new errors introduced)
- [ ] `npm run test` passes

---

## What Does NOT Need Changing

These areas are already dynamic and will automatically pick up the new locale:

| Area | Why it works |
|------|-------------|
| Language selector UI | Reads from `APP_LOCALES` + `LOCALE_CONFIG` |
| Legal admin page | Dynamically builds editor cards from `project_locales` table |
| Legal document validation | Validates against `project_locales` DB rows, not a hardcoded list |
| Legal Zod schema | Uses `z.string().min(1)` — no locale enum |
| Plan i18n form | Reads locales from `project_locales` via `useProjectLocales` hook |
| Public terms/privacy pages | Query by `locale` param — work for any locale with a DB row |
| Middleware / proxy | Reads `routing.locales` dynamically |
| `generateStaticParams` | Uses `routing.locales` — auto-generates pages for new locale |
| Pricing card features | Reads `features_i18n[locale]` with fallback |

---

## Anti-Patterns (FORBIDDEN)

- ❌ Adding the locale to one file but forgetting another (use the checklist)
- ❌ Partially translating `messages/{CODE}.json` — every key must have a value
- ❌ Forgetting the `email` namespace in translations (breaks transactional emails)
- ❌ Hardcoding locale lists anywhere new (always derive from `APP_LOCALES` or `project_locales`)
- ❌ Creating timestamp-named migration files (`20260101000000_*.sql`) — use schema seeds instead
- ❌ Using non-ASCII characters in URL pathnames (must be transliterated kebab-case)
- ❌ Skipping the `EMAIL_MESSAGES` map update (emails will silently fall back to English)
- ❌ Forgetting `ON CONFLICT` clauses in the migration (breaks re-runs)
