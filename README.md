# Saheli Fashion (Memsaab Fashion Suit)

Production-oriented retail catalogue, WhatsApp enquiry platform, and protected Admin Dashboard for **Saheli Fashion** (also known locally as **Memsaab Fashion Suit**), a women's readymade clothing store in **Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi, Uttar Pradesh – 284003, India**.

---

## Key Features

- **Editorial Storefront (`/`)**: Warm ivory, soft beige, muted rose, deep burgundy, and restrained gold aesthetic tailored for Indian women's fashion. Includes hero, 7 shoppable categories, featured collection, new arrivals, admin-editable promotional banner, store location, and WhatsApp CTAs.
- **Collection & Filter Catalogue (`/shop`)**: Search by name/SKU, filter by category, size, color, availability, and verified price range, sort by newest/price/name, and paginate efficiently.
- **Product Detail View (`/shop/[slug]`)**: Multi-image gallery, verified price or honest "Price Available on Enquiry" fallback, size/color selection that dynamically pre-fills product-specific WhatsApp messages, related items, and accurate JSON-LD `Product` metadata.
- **About (`/about`) & Contact (`/contact`)**: Honest store story without fabricated history or timings, plus a rate-limited, honeypot-protected contact enquiry form backed by PostgreSQL (or local dev store).
- **WhatsApp Integration**: Pre-filled `wa.me/916388475712` links across the header, floating button, product cards, product detail pages, and contact page.
- **Protected Admin Dashboard (`/admin`)**:
  - Server-side authenticated access (`/admin/login`)
  - Product CRUD with image upload (JPG/PNG/WebP up to 5 MB with magic-byte validation), variants (sizes & colors), stock, featured/published toggles, and sample flags
  - Category CRUD with safe delete guards
  - Customer Enquiries inbox with status workflow (`new`, `contacted`, `closed`) and WhatsApp reply links
  - Store Settings & Homepage Promotional Content manager (including optional verified customer testimonials)

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS 3 + `Cormorant Garamond` & `Plus Jakarta Sans` (`next/font/google`)
- **Database, Auth & Storage**: Supabase (PostgreSQL + Row Level Security + Auth + Storage)
- **Forms & Validation**: React Hook Form + Zod
- **Icons**: Lucide React
- **Testing**: Vitest

---

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

You can run in **two modes**:

#### Option A: Local Development Fallback Mode (No Supabase credentials required)
Leave `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` empty in `.env.local`, and set:

```env
ADMIN_DEV_EMAIL=admin@sahelifashion.local
ADMIN_DEV_PASSWORD=ChooseAStrongLocalPassword123!
ADMIN_SESSION_SECRET=replace-with-at-least-32-chars-random-secret
```

In this mode:
- Data persists locally in `data/local-dev-store.json` (gitignored) seeded with the 7 store categories and clearly labelled sample items.
- Uploaded images save to `public/uploads/` (gitignored).
- A banner inside `/admin` reminds you that Local Development Mode is active.
- **Important**: Local fallback login is automatically disabled when `NODE_ENV=production`. Production deployments require Supabase.

#### Option B: Full Supabase Mode (Recommended for Production & Staging)
Fill in your Supabase project keys in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Database, RLS & Admin Setup

1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** and execute:
   - `supabase/migrations/001_initial_schema.sql` (creates all 7 tables, indexes, `updated_at` triggers, `public.is_admin()` helper, Row Level Security policies, and the `product-images` storage bucket).
   - `supabase/seed.sql` (inserts default `store_settings` and the 7 categories: Kurtis, Suits, Dupattas, Leggings, Casual Tops, Trousers, Dress Materials).
3. Create your store admin account:
   - Go to **Supabase Dashboard -> Authentication -> Users -> Add User** and create an email/password user.
   - Copy the new user's `UUID` and run this SQL in the SQL Editor:

```sql
INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
VALUES (
  '<USER_UUID_FROM_AUTH_USERS>',
  'owner@sahelifashion.in',
  'Saheli Fashion Owner',
  'owner',
  TRUE
);
```

4. Sign in at `/admin/login` using that Supabase user's email and password.

---

## Build & Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint & Next.js checks
npm test            # Vitest unit & security helper tests
npm run build       # Production Next.js build
```

---

## Deploying to Vercel

1. Push this repository to GitHub (never commit `.env.local` or service-role keys).
2. Import the repository in **Vercel**.
3. Add all environment variables from `.env.example` under **Project Settings -> Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` (your production `https://...` domain)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (`916388475712`)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy. Vercel runs `next build` automatically.

---

## Replacing Sample Data With Real Store Inventory

1. Log in to `/admin`.
2. Go to **Products** to edit each sample item (upload actual store photographs, enter verified INR prices, set stock quantities, and uncheck **Mark as Sample Item**), or delete samples and create your live catalogue.
3. Go to **Store & Promo** to enter confirmed store hours, update the promotional banner, or add verified customer testimonials.

---

## Troubleshooting

- **Admin login says "not authorized for store administration"**: Verify the signed-in Supabase user has an active row (`is_active = TRUE`) in `public.admin_profiles` matching their `auth.users.id`.
- **Image upload fails in production**: Confirm `SUPABASE_SERVICE_ROLE_KEY` is set in Vercel (server-only) and `001_initial_schema.sql` created the `product-images` bucket.
- **Public storefront shows empty categories**: Run `supabase/seed.sql` or create categories inside `/admin -> Categories`.
