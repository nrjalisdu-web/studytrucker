# 🕯️ NR Jalis Study Tracker — Vercel + Supabase version

Your full website with **user login and data sync**: a student logs in once,
and their subjects, daily targets and study sessions appear on phone, tablet
and laptop. Hosting is free: **GitHub** (code) + **Supabase** (login + database)
+ **Vercel** (live website).

> সংক্ষেপে: GitHub-এ code রাখবে, Supabase-এ login + data থাকবে, Vercel website
> live করবে। সব free. নিচের step গুলো একে একে follow করো — মোটামুটি 20–30 মিনিট।

## Files in this folder

| File | What it is |
|---|---|
| `index.html` | The whole app (design + timers + weather + reminders) |
| `config.js` | **You edit this one file** — paste your Supabase URL + anon key |
| `supabase-schema.sql` | Database tables + security rules (run once in Supabase) |
| `vercel.json` | Small Vercel settings (already done for you) |
| `README.md` | This guide |

Until you fill in `config.js`, the site runs in **demo mode** (data saves in
the browser only). That is normal — login turns on after Step 2.

---

## Step 1 — GitHub: put the code online

1. Go to <https://github.com> → **Sign up** (free). Use your email, pick a
   username — this username will be part of your identity, choose a good one.
2. Click **+** (top right) → **New repository**.
   - Repository name: `nr-jalis-study-tracker`
   - Public is fine (your anon key is safe to share — see Security below).
   - Click **Create repository**.
3. On the new repo page click **uploading an existing file** (or
   **Add file → Upload files**).
4. Drag in all 5 files from this folder (`index.html`, `config.js`,
   `supabase-schema.sql`, `vercel.json`, `README.md`) → **Commit changes**.

> 💡 পরে config.js বদলালে GitHub-এ file টা খুলে ✏️ edit করে commit করলেই
> Vercel নিজে নিজে website update করে দেবে।

## Step 2 — Supabase: login + database

1. Go to <https://supabase.com> → **Start your project** → sign in with GitHub
   (easiest) or email.
2. **New project**: name `nr-jalis`, set a strong database password
   (**save it somewhere safe** — you rarely need it, but losing it is a pain),
   region: pick **Singapore** or **Mumbai** (closest to Bangladesh) → **Create**.
   Wait ~2 minutes while it sets up.
3. **Create the tables:** left menu → **SQL Editor** → **New query** →
   open `supabase-schema.sql`, copy everything, paste, click **Run**.
   You should see *"Success. No rows returned"*. ✅
4. **Copy your two keys:** left menu → **Settings** (gear) → **API**.
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public** key (long text starting with `eyJ…`)
5. **Paste them into `config.js`** — on GitHub, open `config.js` → ✏️ →
   replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_PUBLIC_KEY`
   with your real values (keep the quotes) → **Commit changes**.
6. **Email login is on by default.** Check: left menu →
   **Authentication → Providers → Email** = enabled.
   - **"Confirm email"** setting: if ON, new users must click a link in
     their email before first login (safer, recommended). If OFF, signup
     logs in instantly (easier for testing).
   - ⚠️ Free-tier limit: Supabase's built-in email sender only sends a
     **few confirmation emails per hour** (about 2/hour) and only to
     project team members by default in some cases. For a class full of
     students signing up together this can block people. Options:
     turn **Confirm email OFF**, or later add your own SMTP
     (Authentication → Emails → SMTP settings), or enable the
     **Google provider** (Authentication → Providers → Google) so students
     log in with one tap. Google needs a Google Cloud OAuth client — do
     this later, email login is enough to start.

## Step 3 — Vercel: make the website live

1. Go to <https://vercel.com> → **Sign Up** → **Continue with GitHub**.
2. **Add New… → Project** → find `nr-jalis-study-tracker` → **Import**.
3. Change nothing (no framework, no build command — it is a static site)
   → **Deploy**. Wait ~1 minute. 🎉
4. You get a live URL like `https://nr-jalis-study-tracker.vercel.app`.
   Open it — your NR Jalis tracker is live for the whole world.

> Vercel free (Hobby) plan is for personal / non-commercial use — perfect
> for a student project. Every time you commit to GitHub, Vercel redeploys
> automatically.

## Step 4 — Tell Supabase your website address

So confirmation emails send users back to your site:

1. Supabase → **Authentication → URL Configuration**.
2. **Site URL:** `https://nr-jalis-study-tracker.vercel.app` (your real URL).
3. **Redirect URLs → Add URL:** the same address, plus
   `https://nr-jalis-study-tracker.vercel.app/**` → **Save**.

## Step 5 — Test the sync 📱💻

1. On your **laptop**, open the live URL → **Sign up** with your email +
   password (confirm by email if asked) → **Login**.
2. Add a subject (e.g. English, 60 min) and a target. Run a 15-minute
   focus timer or tap **Finish & Save** after a minute.
3. On your **phone**, open the same URL → **Login** with the same email.
   Your subject, target and minutes should already be there. ☁️✅
4. Add another target on the phone, refresh the laptop — it appears.
   Sync working!

First login bonus: anything you made in demo mode on that browser is
uploaded to your account automatically.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Site says **"Demo mode"** | `config.js` still has the `YOUR_…` placeholders, or you edited it locally but did not commit to GitHub. Fix, commit, wait for Vercel redeploy. |
| **"Invalid API key"** / login always fails | Wrong key copied. Use the **anon public** key (not `service_role`), no spaces, quotes kept. Project URL must start with `https://` and have no trailing path. |
| Signup works but **no confirmation email** | Free email limit (see Step 2.6), or check spam. Easiest fix: Authentication → Providers → Email → turn **Confirm email OFF**, then sign up again. |
| **"new row violates row-level security policy"** | The SQL was not run, or only partly. Re-run the whole `supabase-schema.sql` in SQL Editor (safe to re-run). |
| Data saved on laptop **not on phone** | Both devices must be **logged in with the same account**. Logged-out = browser-only demo data. |
| Login suddenly stops working after days away | **Free Supabase projects pause after ~1 week of inactivity.** Supabase emails you a warning first. Fix: supabase.com → your project → **Restore / Resume**. Data is kept (restore window is long). Daily student use prevents pausing. |
| Weather not loading | Check internet; Open-Meteo is free and needs no key. City search needs correct English spelling. |
| Alarm did not ring | Alarm only rings while the page is open (browser rule). Keep the tab open while studying. |

## Security notes 🔐

- The **anon public key** in `config.js` is *designed* to be public — every
  visitor's browser uses it. It is safe **only because** `supabase-schema.sql`
  turns on **Row Level Security**: each user can select/insert/update/delete
  **only their own rows** (`auth.uid() = user_id`). Never disable RLS.
- The **`service_role` key** bypasses all security. **Never** put it in
  `config.js`, GitHub, or share it with anyone. This app never needs it.
- Keep your Supabase database password and GitHub/Vercel logins private,
  and turn on two-factor authentication (2FA) on GitHub when you can.
- Passwords of your users are handled by Supabase Auth (hashed) — you never
  see or store them yourself.

## What you (Naim) do vs what is already done

**Already done for you:** the full app, database design + security policies,
Vercel settings, demo-mode fallback, this guide.

**Only you can do** (accounts are personal): create GitHub / Supabase /
Vercel accounts, run the SQL, paste your two keys into `config.js`, click
Deploy, and test login on your phone + laptop. Follow Steps 1–5 above.

— NR Jalis 🕯️ *"My Lord, increase me in knowledge." (Qur'an 20:114)*
