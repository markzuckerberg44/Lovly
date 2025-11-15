// ========================================
// SUPABASE CONFIGURATION
// ========================================

const SUPABASE_URL = 'https://vcoxqahymutehlubfjel.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjb3hxYWh5bXV0ZWhsdWJmamVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxNjM1NjgsImV4cCI6MjA3ODczOTU2OH0.WltVmUkJidulTHvrLnHvn3D_gEfhxOWO61U9_dqSvIM';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Export for use in other files
window.supabaseClient = supabase;
