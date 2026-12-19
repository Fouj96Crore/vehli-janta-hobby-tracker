/* Supabase connection for cloud sync.
   Paste the two values from your Supabase project here (see SETUP-GUIDE.md, Part D).
   Both are safe to put in public code, because row-level security decides who can see which rows.
   Never put the "secret" or "service_role" key here.
   Leave them empty and the app works exactly like before, offline only. */
window.HHM_SUPABASE = {
  url: 'https://ywfqfvpplkxvbhjvrgsa.supabase.co',             // just the project address, nothing after .co
  publishableKey: 'sb_publishable_RKqp7Ew1Ws0keo4E4Cxprg_aFKHq4vA'  // starts with sb_publishable_ (an older "anon" key starting with eyJ works too)
};
