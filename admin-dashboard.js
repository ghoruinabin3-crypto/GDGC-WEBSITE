
const SUPABASE_URL = "https://uolpaspxgqpphtkrzotm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_4rOcGPudBHg75twoiRpycA__1Ps04n5";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

const table = document.getElementById("membersTable");
const message = document.getElementById("dashboardMessage");
const logoutBtn = document.getElementById("logoutBtn");

async function loadDashboard() {
    const { data: sessionData } = await supabaseClient.auth.getSession();
    const user = sessionData.session?.user;

    if (!user) {
        window.location.href = "admin.html";
        return;
    }

    const { data: admin, error: adminError } = await supabaseClient
        .from("members")
        .select("role")
        .eq("id", user.id)
        .single();

    if (adminError || admin?.role !== "admin") {
        await supabaseClient.auth.signOut();
        window.location.href = "admin.html";
        return;
    }

    const { data: members, error } = await supabaseClient
        .from("members")
        .select("full_name, email, domain, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        message.textContent = "Unable to load members: " + error.message;
        return;
    }

    table.innerHTML = "";

    members.forEach(member => {
        const row = document.createElement("tr");

        [member.full_name, member.email, member.domain,
         member.created_at ? new Date(member.created_at).toLocaleDateString() : "N/A"
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value || "N/A";
            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    message.textContent = "Total registered members: " + members.length;
}

logoutBtn.addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
    window.location.href = "admin.html";
});

loadDashboard();
