// Paste your Supabase Project URL and anon/public key here.
// Never put the service_role key in website JavaScript.
window.SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";https://cljkmyolqcdlvntagtgr.supabase.co/rest/v1/
window.SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsamtteW9scWNkbHZudGFndGdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0NzE1ODYsImV4cCI6MjExNDA0NzU4Nn0.rCDcI9OtNgWharFP4yJ0_muLEaxyeY0-vDqUCLausQc

window.isSupabaseConfigured = function () {
  return window.SUPABASE_URL.startsWith("https://") &&
         !window.SUPABASE_URL.includes("YOUR_") &&
         window.SUPABASE_ANON_KEY.length > 20 &&
         !window.SUPABASE_ANON_KEY.includes("YOUR_");
};
