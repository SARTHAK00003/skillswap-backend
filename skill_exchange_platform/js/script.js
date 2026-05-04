const currentPage = window.location.pathname;
const protectedPages = ["dashboard.html", "search.html", "request.html"];

if (protectedPages.some(p => currentPage.includes(p))) {
    if (!localStorage.getItem("userId")) {
        window.location.href = "index.html";
    }
}
// ==========================================
// BASE URL (BACKEND)
// ==========================================
const BASE_URL = "http://localhost:3000";





// ==========================================
// ===== INDEX PAGE (LOGIN / SIGNUP) =====
// ==========================================
// ==========================================
// ===== INDEX PAGE (LOGIN / SIGNUP) =====
// ==========================================
if (document.getElementById("signInBtn")) {

    const signInBtn = document.getElementById("signInBtn");
    const signUpBtn = document.getElementById("signUpBtn");
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const nav = document.querySelector("nav");

    // Default state
    signupForm.style.display = "none";
    signInBtn.classList.add("active");

    // Toggle buttons
    signInBtn.addEventListener("click", () => {
        loginForm.style.display = "flex";
        signupForm.style.display = "none";
        nav.classList.remove("signup");
        signInBtn.classList.add("active");
        signUpBtn.classList.remove("active");
    });

    signUpBtn.addEventListener("click", () => {
        signupForm.style.display = "flex";
        loginForm.style.display = "none";
        nav.classList.add("signup");
        signUpBtn.classList.add("active");
        signInBtn.classList.remove("active");
    });

    // 🔥 LOGIN
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const username = document.getElementById("login-username").value;
        const password = document.getElementById("login-password").value;

        const res = await fetch(`${BASE_URL}/login`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (data.success) {
            localStorage.setItem("userId", data.userId);
            showPopup("Login Successful", "Redirecting...");
            window.location.href = "dashboard.html";
        } else {
            alert("Invalid credentials!");
        }
    });

    // 🔥 SIGNUP
    signupForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const name = document.getElementById("signup-name").value;
        const email = document.getElementById("signup-email").value;
        const username = document.getElementById("signup-username").value;
        const password = document.getElementById("signup-password").value;

        const res = await fetch(`${BASE_URL}/signup`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ name, email, username, password })
        });

        const data = await res.json();

        if (data.success) {
            showPopup("🎉 Signup Successful", `Welcome ${data.name}!`);
        } else {
            alert(data.message);
        }
    });
}


// ==========================================
// ===== DASHBOARD PAGE =====
// ==========================================
if (currentPage.includes("dashboard.html")) {

    const skillForm = document.getElementById("skillForm");

    skillForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const userId = localStorage.getItem("userId");

        const offerSkill = document.getElementById("offer-skill").value;
        const offerLevel = document.getElementById("offer-level").value;

        const wantSkill = document.getElementById("want-skill").value;
        const wantLevel = document.getElementById("want-level").value;

        // 🔥 SEND OFFER SKILL
        await fetch("http://localhost:3000/addSkill", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                userId,
                skill: offerSkill,
                level: offerLevel,
                type: "offer"
            })
        });

        // 🔥 SEND WANT SKILL
        await fetch("http://localhost:3000/addSkill", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                userId,
                skill: wantSkill,
                level: wantLevel,
                type: "want"
            })
        });

        alert("Skills Saved Successfully!");
        window.location.href = "search.html";
    });
}


// ==========================================
// ===== SEARCH PAGE =====
// ==========================================
if (currentPage.includes("search.html")) {

    const searchForm = document.querySelector("form");
    const resultsDiv = document.getElementById("results");

    searchForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const skill = document.getElementById("search-skill").value;
        const type = document.getElementById("search-type").value;

        const res = await fetch(`${BASE_URL}/search?skill=${skill}&type=${type}`);
        const data = await res.json();

        resultsDiv.innerHTML = "";

        if (data.length === 0) {
            resultsDiv.innerHTML = "<p>No users found</p>";
            return;
        }

        data.forEach(user => {
            resultsDiv.innerHTML += `
                <div class="card">
                    <h3>${user.name}</h3>
                    <p>Skill: ${user.skill_name}</p>
                    <p>Level: ${user.level}</p>
                    <p>Contact: ${user.email}</p>
                    <button onclick="connectUser(${user.id}, '${user.name}')">Connect</button>
                </div>
            `;
        });
    });
}


// ==========================================
// SEND REQUEST FUNCTION
// ==========================================
async function sendRequest(receiverId) {
    const sender = localStorage.getItem("userId");

    const res = await fetch(`${BASE_URL}/request`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            sender,
            receiver: receiverId,
            message: "Let's exchange skills!"
        })
    });

    const data = await res.json();

    if (data.success) {
        alert("Request sent!");
    }
}


// ==========================================
// ===== REQUEST PAGE =====
// ==========================================
if (currentPage.includes("request.html")) {

    const requestForm = document.getElementById("requestForm");
    const userNameDisplay = document.getElementById("selected-user");

    const receiverId = localStorage.getItem("receiverId");
    const receiverName = localStorage.getItem("receiverName");

    // Show selected user
    userNameDisplay.textContent = receiverName || "Unknown User";

    requestForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const sender = localStorage.getItem("userId");
        const message = document.getElementById("message").value;

        const res = await fetch("http://localhost:3000/request", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                sender,
                receiver: receiverId,
                message
            })
        });

        const data = await res.json();

        if (data.success) {
            showPopup("Success", "Request sent successfully!");
            window.location.href = "search.html";
        }
    });
}
// ==========================================
// CONNECT USER FUNCTION (GLOBAL)
// ==========================================
function connectUser(id, name) {
    localStorage.setItem("receiverId", id);
    localStorage.setItem("receiverName", name);

    window.location.href = "request.html";
}
function showPopup(title, text) {
    document.getElementById("popup-title").innerText = title;
    document.getElementById("popup-text").innerText = text;
    document.getElementById("popup").style.display = "flex";
}

function closePopup() {
    document.getElementById("popup").style.display = "none";
}
function logout() {
    localStorage.removeItem("userId");
    window.location.href = "index.html";
}
if (currentPage.includes("viewRequests.html")) {

    const userId = localStorage.getItem("userId");
    const container = document.getElementById("requestList");

    fetch(`http://localhost:3000/requests/${userId}`)
        .then(res => res.json())
        .then(data => {

            if (data.length === 0) {
                container.innerHTML = "<p>No requests</p>";
                return;
            }

   data.forEach(req => {
    container.innerHTML += `
        <div class="request-card">
            <h3>${req.sender_name}</h3>
            <p>${req.message}</p>
            <p class="request-status">Status: ${req.status}</p>

            ${
                req.status === "pending" && req.id
                ? `
                <div class="request-actions">
                    <button class="accept-btn" data-id="${req.id}">Accept</button>
                    <button class="reject-btn" data-id="${req.id}">Reject</button>
                </div>
                `
                : ""
            }
        </div>
    `;
});

        });
}

async function updateRequest(id, status) {

    if (!id) {
        console.log("Invalid request ID");
        return;
    }

    try {
        const res = await fetch("http://localhost:3000/updateRequest", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                requestId: id,
                status: status
            })
        });

        const data = await res.json();

        if (data.success) {
            showPopup("Updated", `Request ${status}`);
            location.reload();
        } else {
            alert("Failed to update");
        }

    } catch (err) {
        console.log(err);
        alert("Server error");
    }
}