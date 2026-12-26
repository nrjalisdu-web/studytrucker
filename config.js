// ============================================================
//  NR Jalis Study Tracker — Supabase connection settings
// ============================================================
//  Naim, fill in your two values below (README.md, Step 2).
//  Supabase dashboard → your project → Settings → API:
//    1) "Project URL"        → paste as SUPABASE_URL
//    2) "anon public" key    → paste as SUPABASE_ANON_KEY
//
//  ✅ The anon (public) key is SAFE to put here and to upload
//     to GitHub — but ONLY because Row Level Security (RLS) is
//     switched on by supabase-schema.sql. RLS makes sure every
//     user can only read/write their own rows.
//
//  ⛔ NEVER put the "service_role" key here or anywhere in this
//     website. That key bypasses all security. It must stay
//     secret forever. This app never needs it.
// ============================================================
window.NRJALIS_CONFIG = {
  SUPABASE_URL: "YOUR_SUPABASE_PROJECT_URL",
  SUPABASE_ANON_KEY: "YOUR_SUPABASE_ANON_PUBLIC_KEY"
};
