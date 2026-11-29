/* br0coach — backend switch.
   Both empty  → local mode: everything lives in this browser's localStorage (demo seeding available).
   Both filled → backend mode: Supabase auth + shared data (Project Settings → API → Project URL / anon public key).
   The anon key is public by design; access is limited by the RLS policies in backend/schema.sql. */
const SUPABASE_URL = 'https://vbtckamutadrorlzobpz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZidGNrYW11dGFkcm9ybHpvYnB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NzA1MzcsImV4cCI6MjExMTU0NjUzN30.vwCHcGf20BRhADDb4KC0aEwK4GRgZzF1Z7UVJtLdRCw';
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
