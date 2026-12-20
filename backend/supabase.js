
require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const commonOptions = {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
    }
};

// Database client: Secret key only
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    commonOptions
);

// Authentication client: Publishable key
const authSupabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    commonOptions
);

console.log("Supabase URL loaded:", !!process.env.SUPABASE_URL);
console.log("Database secret key loaded:", !!process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log("Publishable key loaded:", !!process.env.SUPABASE_PUBLISHABLE_KEY);

module.exports = { supabase, authSupabase };
