
/* =========================================================
   CROWN UP AI — SUPABASE AUTHENTICATION
   Supabase JS v2
   ========================================================= */

const SUPABASE_URL = "https://pypzqqqcenmbadejsxks.supabase.co";
const SUPABASE_KEY = "sb_publishable_fFpJfrT3LT8WJT4E5MvCMw_TuPRGqlI";

// Initialize Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Page URL helper — supports GitHub Pages subdirectories
function pageUrl(file) {
    return new URL(file, window.location.href).href;
}

// DOM helper
function getElement(id) {
    return document.getElementById(id);
}

// Display messages
function showMessage(elementId, message, type = "error") {
    const element = getElement(elementId);

    if (!element) {
        alert(message);
        return;
    }

    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = "block";
}

function clearMessage(elementId) {
    const element = getElement(elementId);

    if (element) {
        element.textContent = "";
        element.style.display = "none";
    }
}

// Set button loading state
function setLoading(button, loading, loadingText = "Please wait...") {
    if (!button) return;

    if (loading) {
        button.dataset.originalText = button.textContent;
        button.textContent = loadingText;
        button.disabled = true;
    } else {
        button.textContent =
            button.dataset.originalText || "Continue";
        button.disabled = false;
    }
}

// Email validation
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Password validation
function validPassword(password) {
    return typeof password === "string" && password.length >= 8;
}

// Redirect authenticated users
async function redirectIfAuthenticated() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    if (data.session) {
        window.location.replace(pageUrl("dashboard.html"));
    }
}

// =========================================================
// SIGN IN — index.html
// =========================================================

async function signIn(event) {
    if (event) event.preventDefault();

    const email = getElement("email")?.value.trim();
    const password = getElement("password")?.value;
    const button = getElement("loginButton");

    clearMessage("loginMessage");

    if (!email || !password) {
        showMessage("loginMessage", "Enter your email and password.");
        return;
    }

    if (!validEmail(email)) {
        showMessage("loginMessage", "Enter a valid email address.");
        return;
    }

    setLoading(button, true, "Signing in...");

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        if (!data.session) {
            throw new Error("Unable to create a login session.");
        }

        window.location.replace(pageUrl("dashboard.html"));

    } catch (error) {
        showMessage("loginMessage", error.message || "Sign in failed.");
    } finally {
        setLoading(button, false);
    }
}

// =========================================================
// REGISTER — register.html
// =========================================================

async function register(event) {
    if (event) event.preventDefault();

    const fullName = getElement("fullName")?.value.trim();
    const email = getElement("email")?.value.trim();
    const password = getElement("password")?.value;
    const confirmPassword = getElement("confirmPassword")?.value;
    const button = getElement("registerButton");

    clearMessage("registerMessage");

    if (!fullName || !email || !password || !confirmPassword) {
        showMessage("registerMessage", "Complete all required fields.");
        return;
    }

    if (!validEmail(email)) {
        showMessage("registerMessage", "Enter a valid email address.");
        return;
    }

    if (!validPassword(password)) {
        showMessage("registerMessage", "Your password must be at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("registerMessage", "Your passwords do not match.");
        return;
    }

    setLoading(button, true, "Creating account...");

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName
                },
                emailRedirectTo: pageUrl("index.html")
            }
        });

        if (error) throw error;

        if (data.session) {
            window.location.replace(pageUrl("dashboard.html"));
            return;
        }

        showMessage(
            "registerMessage",
            "Account created! Check your email to verify your account.",
            "success"
        );

    } catch (error) {
        showMessage("registerMessage", error.message || "Registration failed.");
    } finally {
        setLoading(button, false);
    }
}

// =========================================================
// PASSWORD RESET REQUEST — reset-password.html
// =========================================================

async function resetPassword(event) {
    if (event) event.preventDefault();

    const email = getElement("email")?.value.trim();
    const button = getElement("resetButton");

    clearMessage("resetMessage");

    if (!email || !validEmail(email)) {
        showMessage("resetMessage", "Enter a valid email address.");
        return;
    }

    setLoading(button, true, "Sending email...");

    try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: pageUrl("update-password.html")
            }
        );

        if (error) throw error;

        showMessage(
            "resetMessage",
            "If an account exists for that email, a password reset link has been sent.",
            "success"
        );

    } catch (error) {
        showMessage("resetMessage", error.message || "Unable to send reset email.");
    } finally {
        setLoading(button, false);
    }
}

// =========================================================
// UPDATE PASSWORD — update-password.html
// =========================================================

async function updatePassword(event) {
    if (event) event.preventDefault();

    const password = getElement("password")?.value;
    const confirmPassword = getElement("confirmPassword")?.value;
    const button = getElement("updatePasswordButton");

    clearMessage("updatePasswordMessage");

    if (!password || !confirmPassword) {
        showMessage("updatePasswordMessage", "Complete both password fields.");
        return;
    }

    if (!validPassword(password)) {
        showMessage(
            "updatePasswordMessage",
            "Your password must be at least 8 characters."
        );
        return;
    }

    if (password !== confirmPassword) {
        showMessage("updatePasswordMessage", "Your passwords do not match.");
        return;
    }

    setLoading(button, true, "Updating password...");

    try {
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        if (!sessionData.session) {
            throw new Error("Your reset session is missing or expired. Request a new reset link.");
        }

        const { error } = await supabaseClient.auth.updateUser({
            password
        });

        if (error) throw error;

        showMessage(
            "updatePasswordMessage",
            "Password updated successfully. You can now sign in.",
            "success"
        );

        setTimeout(() => {
            window.location.replace(pageUrl("index.html"));
        }, 1800);

    } catch (error) {
        showMessage(
            "updatePasswordMessage",
            error.message || "Unable to update your password."
        );
    } finally {
        setLoading(button, false);
    }
}

// =========================================================
// DASHBOARD — dashboard.html
// =========================================================

async function loadDashboard() {
    const userElement = getElement("userEmail");
    const nameElement = getElement("userName");

    try {
        const { data, error } = await supabaseClient.auth.getUser();

        if (error) throw error;

        const user = data.user;

        if (!user) {
            window.location.replace(pageUrl("index.html"));
            return;
        }

        if (userElement) {
            userElement.textContent = user.email || "";
        }

        if (nameElement) {
            nameElement.textContent =
                user.user_metadata?.full_name || "Crown Up Member";
        }

    } catch (error) {
        console.error("Dashboard authentication error:", error);
        window.location.replace(pageUrl("index.html"));
    }
}

// =========================================================
// SIGN OUT
// =========================================================

async function signOut() {
    try {
        const { error } = await supabaseClient.auth.signOut();

        if (error) throw error;

        window.location.replace(pageUrl("index.html"));

    } catch (error) {
        console.error("Sign out failed:", error);
        alert("Unable to sign out. Please try again.");
    }
}

// =========================================================
// AUTH STATE LISTENER
// =========================================================

supabaseClient.auth.onAuthStateChange((event, session) => {
    console.log("Authentication event:", event);

    if (event === "SIGNED_OUT") {
        const protectedPage =
            window.location.pathname.endsWith("/dashboard.html");

        if (protectedPage) {
            window.location.replace(pageUrl("index.html"));
        }
    }
});

// =========================================================
// AUTOMATIC PAGE INITIALIZATION
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    const currentPage = window.location.pathname;

    // Sign in page
    if (currentPage.endsWith("/index.html") ||
        currentPage.endsWith("/")) {
        redirectIfAuthenticated();

        getElement("loginForm")?.addEventListener("submit", signIn);
    }

    // Registration page
    if (currentPage.endsWith("/register.html")) {
        redirectIfAuthenticated();

        getElement("registerForm")?.addEventListener("submit", register);
    }

    // Password reset request page
    if (currentPage.endsWith("/reset-password.html")) {
        getElement("resetForm")?.addEventListener("submit", resetPassword);
    }

    // Update password page
    if (currentPage.endsWith("/update-password.html")) {
        getElement("updatePasswordForm")?.addEventListener(
            "submit",
            updatePassword
        );
    }

    // Dashboard page
    if (currentPage.endsWith("/dashboard.html")) {
        loadDashboard();

        getElement("logoutButton")?.addEventListener("click", signOut);
    }
});
