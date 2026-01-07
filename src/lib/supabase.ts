import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://wfmgycpephcjxlhcyrtk.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4ZDhiMzAzLTlhZDQtNDI1MC05MTliLTg2NGJmYTlkZDY5NiJ9.eyJwcm9qZWN0SWQiOiJ3Zm1neWNwZXBoY2p4bGhjeXJ0ayIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzY3Nzg5MDc4LCJleHAiOjIwODMxNDkwNzgsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.rI3JN1ho9Qcu8HIsxRJFD-QJXdWigR1r7jCQw7kOgWo';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };