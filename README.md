# School Website + Simple CMS

A mobile-first school website with a single-login admin panel, built for Tier-2 / Tier-3
district schools in India (CBSE and Karnataka State Board SSLC / PUC, Nursery to Class 12).

- **Public site:** announcement ticker, sticky header with board codes, hero with trust counters,
  popup admission poster, notice board with PDF circulars and WhatsApp sharing, admissions page
  with a 5-field enquiry form, board results and toppers, bus routes and safety facilities,
  CBSE Appendix-IX Mandatory Public Disclosure (printable), photo gallery with lightbox,
  downloads and a searchable Transfer Certificate list, contact page with map, and a sticky
  Call / WhatsApp bar on phones. `EN | ಕನ್ನಡ` toggle for all labels.
- **Admin (`/admin`):** dashboard, poster and ticker manager, notices, admission enquiry CRM with
  1-tap call / WhatsApp and CSV export, disclosure documents (sections A to E), results and toppers,
  bus routes, gallery with bulk photo upload, school settings and password change.

**Stack:** Next.js 15 (App Router) · TypeScript (strict) · Tailwind CSS v4 · lucide-react ·
PostgreSQL + Prisma · S3-compatible storage (Cloudflare R2 / Supabase) with a local fallback.

> **Build status:** this project was written without Node.js available on the authoring machine,
> so `npm install`, `prisma generate` and `next build` have **not been run yet**. Run the steps
> below and fix anything the first build reports before deploying.

---

## 1. Environment variables

Copy `.env.example` to `.env` and fill it in.

| Variable | Required | What it is |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `SESSION_SECRET` | Yes | 32+ random characters used to sign the admin login cookie. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Changing it logs everyone out. |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Public site address, e.g. `https://www.yourschool.in`. Used in WhatsApp share links, the sitemap and metadata. |
| `S3_ENDPOINT` | Production | S3 API endpoint. R2: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`. Supabase: `https://<PROJECT_REF>.supabase.co/storage/v1/s3`. |
| `S3_REGION` | Production | `auto` for R2; your project region for Supabase (e.g. `ap-south-1`). |
| `S3_BUCKET` | Production | Bucket name. |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Production | S3 API keys for that bucket. |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | Production | Public URL of the bucket. R2: the `r2.dev` URL or your custom domain. Supabase: `https://<PROJECT_REF>.supabase.co/storage/v1/object/public/<BUCKET>`. Also allows `next/image` to optimise these files. |
| `ALLOW_LOCAL_UPLOADS` | No | `true` lets `next start` save uploads to `public/uploads` (only for a single server with a persistent disk; never on Vercel). |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_MOBILE` / `SEED_ADMIN_PASSWORD` | No | Default admin created by the seed script. |

When the `S3_*` variables are empty, uploads in development are saved to `public/uploads`.

## 2. Local setup

Requirements: Node.js 20 LTS or newer and PostgreSQL 14+.

1. Create a database (any of these):
   - Local Postgres: `createdb school_cms`
   - Docker: `docker run --name school-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=school_cms -p 5432:5432 -d postgres:16`
   - A free hosted database (Neon, Supabase).
2. Install and configure:
   ```bash
   cd school-cms
   npm install            # also runs "prisma generate"
   cp .env.example .env   # then edit DATABASE_URL and SESSION_SECRET
   ```
3. Create the tables (this also creates `prisma/migrations/`, commit that folder):
   ```bash
   npx prisma migrate dev --name init
   ```
4. Load the demo content and the default admin:
   ```bash
   npm run db:seed
   ```
   The admin email, mobile number and password are printed in the console. Defaults:
   `principal@school.example` / mobile `0000000000` / password `ChangeMe@2026`.
5. Start the site: `npm run dev`, then open <http://localhost:3000> and <http://localhost:3000/admin/login>.

Useful scripts: `npm run typecheck`, `npm run build`, `npm run db:studio` (browse the database).

## 3. Deploying to Vercel + PostgreSQL

1. **Database:** create a PostgreSQL database (Neon, Supabase, Vercel Postgres or Railway).
   If your provider gives a *pooled* and a *direct* URL, use the pooled one for `DATABASE_URL`
   and run migrations with the direct one (or add `directUrl = env("DIRECT_URL")` to
   `prisma/schema.prisma`).
2. **Storage (Cloudflare R2 example):**
   - Create a bucket, turn on public access (r2.dev URL or a custom domain).
   - Create an R2 API token with Object Read & Write for the bucket.
   - Add a **CORS policy** so the admin panel can upload straight from the browser:
     ```json
     [
       {
         "AllowedOrigins": ["https://www.yourschool.in", "http://localhost:3000"],
         "AllowedMethods": ["PUT", "GET"],
         "AllowedHeaders": ["Content-Type"],
         "MaxAgeSeconds": 3600
       }
     ]
     ```
   - Supabase: create a **public** bucket, enable the S3 protocol in Storage settings and create
     S3 access keys.
3. **Vercel project:** import the repository and set **Root Directory** to `school-cms`.
   The build command (`npm run build`) runs `prisma generate` first.
4. **Environment variables:** add every variable from section 1 in Vercel project settings.
   `NEXT_PUBLIC_MEDIA_BASE_URL` must be set before the build because `next.config.ts` reads it.
5. **Migrate and seed the production database** from your computer, pointing at it:
   ```bash
   DATABASE_URL="<production url>" npx prisma migrate deploy
   DATABASE_URL="<production url>" npm run db:seed   # only once, for the demo content + admin
   ```
6. Log in at `/admin/login`, **change the password** (Settings), then replace the demo content.

Uploads go from the phone straight to R2 / Supabase through a 10-minute presigned URL, so
large PDFs are not limited by Vercel's request size limit. Photos are resized to WebP under
about 400 KB in the browser before upload.

## 4. Demo content to replace before going live

The seed data describes a **fictional** school, "Nandagiri Vidya Niketan (Demo School)".
Replace all of it from the admin panel:

- [ ] **Settings:** school name (English and Kannada), tagline, board type, affiliation no., school
      code, UDISE code, year established, logo, banner photo, headlines, principal name / photo /
      qualification / message, address, PIN code, map, office hours.
- [ ] **Phone numbers:** office, principal and WhatsApp are placeholders (`+91 00000 00000`).
      Every Call and WhatsApp button uses them.
- [ ] **Email:** `office@school.example` is a placeholder.
- [ ] **Poster & ticker:** sample admission poster and ticker text.
- [ ] **Notices:** 5 sample notices with sample PDFs (`public/samples/*.pdf`).
- [ ] **Results & toppers:** 3 sample result rows and 3 sample toppers with placeholder pictures.
- [ ] **Bus routes:** 4 sample routes, village names and bus numbers.
- [ ] **Disclosure:** all section B / C documents point to a sample PDF; staff and infrastructure
      counts in sections D / E are samples; the inspection video link is a placeholder.
- [ ] **Downloads & TC:** sample book list and 3 sample Transfer Certificates.
- [ ] **Gallery:** 4 albums with placeholder illustrations.
- [ ] **Enquiries:** 4 sample enquiries with `0000000001`-style numbers; delete them.
- [ ] **Admin login:** change the default password; update the admin email / mobile in the database
      (`npm run db:studio`) if needed.
- [ ] **Static content** in `src/lib/content.ts`: admission steps, **age criteria** (sample, check the
      latest government order), required documents and the facilities list.

After replacing the content you can delete `public/samples/`.

## 5. Kannada labels need a native-speaker proofread

All Kannada text (`src/lib/i18n.ts`, `src/lib/content.ts`, `src/lib/constants.ts` and the Kannada
seed strings) was machine-assisted. **Please ask a native Kannada speaker, ideally a teacher at the
school, to proofread every Kannada string before launch.** The dictionary is typed, so a missing
key fails the TypeScript build.

## 6. Project structure

```
prisma/
  schema.prisma          Database models
  seed.ts                Demo data for a fictional school
public/samples/          Placeholder images and PDFs used by the seed
src/
  middleware.ts          Protects /admin and /api/admin (signed cookie check)
  app/(site)/            Public pages
  app/admin/login/       Login page
  app/admin/(panel)/     Admin pages (dashboard, notices, enquiries, ...)
  app/api/admin/         Upload (presign + local) and CSV export endpoints
  components/site/       Public UI components
  components/admin/      Admin UI components (upload field, bulk uploader, forms)
  lib/data.ts            All database reads
  lib/storage.ts         Single storage adapter (S3-compatible / local)
  lib/session.ts         Signed session token (Web Crypto, Edge-safe)
  lib/auth.ts            Login cookie and admin checks
  lib/i18n.ts            EN / ಕನ್ನಡ UI labels
  lib/content.ts         Admission steps, age criteria, documents, facilities
  server/actions/        Server actions (all database writes)
```

## 7. Security notes

- One admin role. Passwords are hashed with bcrypt (cost 12). Login attempts are rate limited per
  account (8 per 15 minutes, per server instance).
- The login cookie is HTTP-only, `SameSite=Lax`, `Secure` in production, signed with HMAC-SHA256,
  and lasts 30 days with "Remember me" (12 hours, browser session, without it). Changing the
  password logs out every other device.
- Every admin page, server action and API route checks the session again on the server.
- Uploads accept only JPG, PNG, WebP and PDF up to 10 MB. Local uploads are also checked by file
  signature.
- The public enquiry form has server-side validation, a honeypot field and a per-IP rate limit.
