
const SUPABASE_URL = "https://uolpaspxgqpphtkrzotm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_4rOcGPudBHg75twoiRpycA__1Ps04n5";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

const form = document.getElementById("adminLoginForm");
const message = document.getElementById("adminMessage");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    message.textContent = "Checking admin access...";

    try {
        // Step 1: Authenticate user
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            message.textContent = "Login failed: " + error.message;
            return;
        }

        // Step 2: Get the logged-in user's ID
        const userId = data.user.id;

        console.log("Logged-in user ID:", userId);

        // Step 3: Find their record in members
        const { data: admin, error: adminError } =
            await supabaseClient
                .from("members")
                .select("id, email, role")
                .eq("id", userId)
                .maybeSingle();

        console.log("Admin record:", admin);
        console.log("Admin error:", adminError);

        // Step 4: Handle database errors
        if (adminError) {
            message.textContent =
                "Database permission error: " + adminError.message;
            await supabaseClient.auth.signOut();
            return;
        }

        // Step 5: Check administrator role
        if (!admin) {
            message.textContent =
                "No matching admin record found for this user.";
            await supabaseClient.auth.signOut();
            return;
        }

        if (admin.role !== "admin") {
            message.textContent =
                "Access denied. Your account is not an administrator.";
            await supabaseClient.auth.signOut();
            return;
        }

        // Step 6: Open admin dashboard
        message.textContent = "Admin login successful!";

        window.location.href = "admin-dashboard.html";

    } catch (err) {
        console.error("Admin login error:", err);
        message.textContent = "Something went wrong: " + err.message;
    }
});

