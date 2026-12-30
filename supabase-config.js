// Paste your Supabase Project URL and anon/public key here.
// Never put the service_role key in website JavaScript.
window.SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
window.SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

window.isSupabaseConfigured = function () {
  return window.SUPABASE_URL.startsWith("https://") &&
         !window.SUPABASE_URL.includes("YOUR_") &&
         window.SUPABASE_ANON_KEY.length > 20 &&
         !window.SUPABASE_ANON_KEY.includes("YOUR_");
};
