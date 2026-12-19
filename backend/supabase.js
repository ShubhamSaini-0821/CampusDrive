require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");
console.log("Supabase URL loaded:", !!process.env.SUPABASE_URL);
console.log("Supabase key loaded:", !!process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log("URL:", process.env.SUPABASE_URL);
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = supabase;