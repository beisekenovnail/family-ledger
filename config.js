// Supabase connection. The publishable key is safe to ship in a web page:
// row level security in supabase/schema.sql decides who can read or write.
// Leave supabaseUrl empty to run in local test mode (data stays in this browser).
window.APP_CONFIG = {
  supabaseUrl: 'https://tjmmplkrvpidbjdwvdou.supabase.co',
  supabaseKey: 'sb_publishable_X1E6jCz1TgYgHO78cR4HhA_oNZTZbqf',
  // Logins "nail" and "wanting" become nail@<domain> and wanting@<domain> in Supabase Auth.
  emailDomain: 'familyledger.app',
};
