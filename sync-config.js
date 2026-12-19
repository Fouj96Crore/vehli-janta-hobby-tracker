/* Supabase connection for cloud sync.
   Paste the two values from your Supabase project here (see SUPABASE-SETUP.md, step 5).
   Both are safe to put in public code, because row-level security decides who can see which rows.
   Never put the "secret" or "service_role" key here.
   Leave them empty and the app works exactly like before, offline only. */
window.HHM_SUPABASE = {
  url: 'https://ywfqfvpplkxvbhjvrgsa.supabase.co/rest/v1/',            // e.g. 'https://abcdefghijkl.supabase.co'
  publishableKey: 'sb_publishable_RKqp7Ew1Ws0keo4E4Cxprg_aFKHq4vA'  // e.g. 'sb_publishable_...' (an older "anon" key that starts with 'eyJ' works too)
};
