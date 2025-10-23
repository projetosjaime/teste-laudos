import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nlccypsaddcnbsnbxqwe.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sY2N5cHNhZGRjbmJzbmJ4cXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY1MTUsImV4cCI6MjA3NDY1MjUxNX0.u9seONGjlMayxBJxekm-FTb1mShtQZqnNISNVRJjMEg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);