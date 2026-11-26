
// ======================================
// CAMPUSRIDE - TRANSPORT MANAGEMENT
// ======================================

let currentStudent = null;


// Safe display of user-entered text
function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}


// Get saved data
function getStudents() {
    return JSON.parse(localStorage.getItem("students")) || [];
}

function getApplications() {
    return JSON.parse(localStorage.getItem("applications")) || [];
}


// ======================================
// 1. SWITCH AUTH SCREENS
// ======================================

function showLogin() {
    document.getElementById("loginBox").style.display = "block";
    document.getElementById("registerBox").style.display = "none";
    document.getElementById("adminLoginBox").style.display = "none";
}

function showRegister() {
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("registerBox").style.display = "block";
    document.getElementById("adminLoginBox").style.display = "none";
}

function showAdminLogin() {
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("registerBox").style.display = "none";
    document.getElementById("adminLoginBox").style.display = "block";
}


// ======================================
// 2. STUDENT REGISTRATION
// ======================================

document.getElementById("registerForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let name = document.getElementById("studentName").value.trim();
    let roll = document.getElementById("rollNumber").value.trim();
    let email = document.getElementById("registerEmail").value.trim().toLowerCase();
    let password = document.getElementById("registerPassword").value;

    let students = getStudents();

    let existingStudent = students.find(function(student) {
        return student.email.toLowerCase() === email;
    });

    if (existingStudent) {
        alert("This email is already registered!");
        return;
    }

    students.push({
        name: name,
        roll: roll,
        email: email,
        password: password
    });

    localStorage.setItem("students", JSON.stringify(students));

    alert("Registration Successful! Please Login.");

    document.getElementById("registerForm").reset();

    showLogin();
});


// ======================================
// 3. STUDENT LOGIN
// ======================================

document.getElementById("loginForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let email = document.getElementById("loginEmail").value.trim().toLowerCase();
    let password = document.getElementById("loginPassword").value;

    let students = getStudents();

    let student = students.find(function(s) {
        return s.email.toLowerCase() === email && s.password === password;
    });

    if (!student) {
        alert("Invalid Email or Password!");
        return;
    }

    currentStudent = student;

    document.getElementById("auth-container").style.display = "none";
    document.getElementById("adminDashboard").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    document.getElementById("welcomeName").textContent = student.name;
    document.getElementById("dashName").textContent = student.name;
    document.getElementById("dashRoll").textContent = student.roll;
    document.getElementById("dashEmail").textContent = student.email;

    document.getElementById("profileInitial").textContent =
        student.name.charAt(0).toUpperCase();

    displayApplications();

    document.getElementById("loginForm").reset();
});


// ======================================
// 4. STUDENT LOGOUT
// ======================================

function logout() {

    currentStudent = null;

    document.getElementById("dashboard").style.display = "none";
    document.getElementById("auth-container").style.display = "grid";

    document.getElementById("loginForm").reset();

    showLogin();
}


// ======================================
// 5. BUS PASS APPLICATION
// ======================================

document.getElementById("passForm").addEventListener("submit", function(event) {

    event.preventDefault();

    if (!currentStudent) {
        alert("Please login first!");
        return;
    }

    let application = {
        id: Date.now(),
        studentName: currentStudent.name,
        roll: currentStudent.roll,
        email: currentStudent.email,
        startingPoint: document.getElementById("startingPoint").value,
        destination: document.getElementById("destination").value,
        route: document.getElementById("busRoute").value,
        duration: document.getElementById("passDuration").value,
        status: "Pending"
    };

    let applications = getApplications();

    applications.push(application);

    localStorage.setItem("applications", JSON.stringify(applications));

    document.getElementById("applicationMessage").textContent =
        "✓ Your application has been submitted successfully!";

    document.getElementById("passForm").reset();

    displayApplications();
});


// ======================================
// 6. DISPLAY STUDENT APPLICATIONS
// ======================================

function displayApplications() {

    if (!currentStudent) return;

    let applications = getApplications();

    let myApplications = applications.filter(function(app) {
        return app.email === currentStudent.email;
    });

    let list = document.getElementById("applicationsList");

    list.innerHTML = "";

    document.getElementById("studentTotal").textContent = myApplications.length;

    let pendingCount = myApplications.filter(function(app) {
        return (app.status || "Pending") === "Pending";
    }).length;

    document.getElementById("studentPending").textContent = pendingCount;

    if (myApplications.length === 0) {
        list.innerHTML = '<div class="empty-state">📋 No applications submitted yet. Apply for your first bus pass!</div>';
        return;
    }

    myApplications.forEach(function(app, index) {

        let status = app.status || "Pending";

        let statusClass = status === "Approved"
            ? "status-approved"
            : status === "Rejected"
                ? "status-rejected"
                : "";

        list.innerHTML += `
            <div class="application-item">

                <h3>Application #${index + 1}</h3>

                <p><b>Starting Point:</b> ${safeText(app.startingPoint)}</p>
                <p><b>Destination:</b> ${safeText(app.destination)}</p>
                <p><b>Bus Route:</b> ${safeText(app.route)}</p>
                <p><b>Duration:</b> ${safeText(app.duration)}</p>

                <p><b>Status:</b>
                    <span class="status ${statusClass}">
                        ${safeText(status)}
                    </span>
                </p>

            </div>
        `;
    });
}


// ======================================
// 7. ADMIN LOGIN
// ======================================

document.getElementById("adminLoginForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let email = document.getElementById("adminEmail").value.trim();
    let password = document.getElementById("adminPassword").value;

    if (email === "admin@campus.com" && password === "admin123") {

        currentStudent = null;

        document.getElementById("auth-container").style.display = "none";
        document.getElementById("dashboard").style.display = "none";
        document.getElementById("adminDashboard").style.display = "block";

        displayAdminApplications();

        document.getElementById("adminLoginForm").reset();

        alert("Welcome Admin!");

    } else {

        alert("Invalid Admin Email or Password!");

    }
});


// ======================================
// 8. DISPLAY ALL APPLICATIONS FOR ADMIN
// ======================================

function displayAdminApplications() {

    let applications = getApplications();

    let adminList = document.getElementById("adminApplications");

    adminList.innerHTML = "";

    document.getElementById("adminTotal").textContent = applications.length;

    document.getElementById("adminPending").textContent =
        applications.filter(app => (app.status || "Pending") === "Pending").length;

    document.getElementById("adminApproved").textContent =
        applications.filter(app => app.status === "Approved").length;

    document.getElementById("adminRejected").textContent =
        applications.filter(app => app.status === "Rejected").length;

    if (applications.length === 0) {

        adminList.innerHTML =
            '<div class="empty-state">📋 No applications available yet.</div>';

        return;
    }

    applications.forEach(function(app, index) {

        let status = app.status || "Pending";

        let statusClass = status === "Approved"
            ? "status-approved"
            : status === "Rejected"
                ? "status-rejected"
                : "";

        adminList.innerHTML += `

            <div class="admin-application">

                <h3>Application #${index + 1}</h3>

                <p><b>Student Name:</b> ${safeText(app.studentName || "Previous application")}</p>
                <p><b>Roll Number:</b> ${safeText(app.roll || "Not available")}</p>
                <p><b>Email:</b> ${safeText(app.email || "Not available")}</p>
                <p><b>Starting Point:</b> ${safeText(app.startingPoint)}</p>
                <p><b>Destination:</b> ${safeText(app.destination)}</p>
                <p><b>Route:</b> ${safeText(app.route)}</p>
                <p><b>Duration:</b> ${safeText(app.duration)}</p>

                <p><b>Status:</b>
                    <span class="status ${statusClass}">
                        ${safeText(status)}
                    </span>
                </p>

                <div class="admin-actions">

                    <button class="approve-btn"
                        onclick="updateStatus(${index}, 'Approved')">
                        ✓ Approve
                    </button>

                    <button class="reject-btn"
                        onclick="updateStatus(${index}, 'Rejected')">
                        ✕ Reject
                    </button>

                </div>

            </div>
        `;
    });
}


// ======================================
// 9. UPDATE APPLICATION STATUS
// ======================================

function updateStatus(index, newStatus) {

    let applications = getApplications();

    if (!applications[index]) return;

    applications[index].status = newStatus;

    localStorage.setItem("applications", JSON.stringify(applications));

    displayAdminApplications();

    alert("Application " + newStatus + " successfully!");
}


// ======================================
// 10. ADMIN LOGOUT
// ======================================

function adminLogout() {

    document.getElementById("adminDashboard").style.display = "none";
    document.getElementById("auth-container").style.display = "grid";

    document.getElementById("adminLoginForm").reset();

    showLogin();
}

