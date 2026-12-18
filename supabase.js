
// Supabase Project URL
const SUPABASE_URL = "https://uolpaspxgqpphtkrzotm.supabase.co";

// Supabase Publishable Key
const SUPABASE_ANON_KEY = "sb_publishable_4rOcGPudBHg75twoiRpycA__1Ps04n5";

// Connect to Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

console.log("Supabase connected successfully!");
