
// SUPABASE CONNECTION
const SUPABASE_URL = "https://uolpaspxgqpphtkrzotm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_4rOcGPudBHg75twoiRpycA__1Ps04n5";

const supabaseClient = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

document.addEventListener("DOMContentLoaded", function () {

    // DARK / LIGHT MODE
    const themeToggle = document.getElementById("themeToggle");

    if (themeToggle) {
        const savedTheme = localStorage.getItem("gdgc-theme");

        if (savedTheme === "light") {
            document.body.classList.add("light-theme");
        }

        themeToggle.textContent =
            document.body.classList.contains("light-theme") ? "☾" : "☼";

        themeToggle.addEventListener("click", function () {
            document.body.classList.toggle("light-theme");

            const isLight = document.body.classList.contains("light-theme");

            localStorage.setItem("gdgc-theme", isLight ? "light" : "dark");
            themeToggle.textContent = isLight ? "☾" : "☼";
        });
    }

    // MOBILE MENU
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", function () {
            navLinks.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                navLinks.classList.contains("open")
            );
        });

        document.querySelectorAll(".nav-links a").forEach(function (link) {
            link.addEventListener("click", function () {
                navLinks.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // JOIN FORM
    
const joinForm = document.getElementById("joinForm");

if (joinForm) {
    joinForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!joinForm.reportValidity()) return;

        const formMessage = document.getElementById("formMessage");
        const submitButton = joinForm.querySelector("button[type='submit']");

        const fullName = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const domain = document.getElementById("domain").value;

        if (!supabaseClient) {
            formMessage.textContent = "Supabase connection is missing.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Registering...";

        try {
            const password = prompt(
                "Create a password for your GDGC member account (minimum 6 characters):"
            );

            if (!password || password.length < 6) {
                throw new Error("Please enter a password of at least 6 characters.");
            }

            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: fullName
                    }
                }
            });

            if (error) throw error;

            if (!data.user) {
                throw new Error("User account was not created.");
            }

            if (!data.session) {
                formMessage.textContent =
                    "Check your email to confirm your account. Registration details will be saved after confirmation.";
                return;
            }

            const { error: insertError } = await supabaseClient
                .from("members")
                .insert([{
                    id: data.user.id,
                    full_name: fullName,
                    email: email,
                    domain: domain
                }]);

            if (insertError) throw insertError;

            formMessage.textContent =
                "Registration successful! Welcome to GDGC MSIT.";

            joinForm.reset();

        } catch (error) {
            console.error("Registration error:", error);
            formMessage.textContent =
                "Registration failed: " + error.message;

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Interest ↗";
        }
    });
}

// LOGIN FORM
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const loginMessage = document.getElementById("loginMessage");
        const loginButton = loginForm.querySelector("button[type='submit']");

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        if (!supabaseClient) {
            loginMessage.textContent = "Supabase connection is missing.";
            return;
        }

        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            loginMessage.textContent = "Login successful! Welcome back.";
            loginForm.reset();

        } catch (error) {
            console.error("Login error:", error);
            loginMessage.textContent = "Login failed: " + error.message;

        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login ↗";
        }
    });
}



    // FOOTER YEAR
    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

});

async function resetPassword(email) {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: "http://127.0.0.1:5502/gdgc%20final%202.html"
    });

    if (error) {
        alert("Error: " + error.message);
    } else {
        alert("Password reset email sent! Check your inbox.");
    }
}


