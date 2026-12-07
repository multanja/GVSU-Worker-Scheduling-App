"use strict";

// GVSU Worker Scheduling App
// CIS 350 - Introduction to Software Engineering
// Release 2 Prototype

const STORAGE_KEY = "gvsu_worker_scheduling_v1";
let currentEmployee = null;
let currentRole = null;

/**
 * Loads saved application data from local storage.
 * Initializes empty schedules, availability, and requests
 * if no valid saved data exists.
 * @returns {Object} Application data.
 */
function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);

            if (
                parsed &&
                Array.isArray(parsed.schedules) &&
                Array.isArray(parsed.availability) &&
                Array.isArray(parsed.requests)
            ) {
                return parsed;
            }
        } catch (error) {
            console.error("Unable to load saved data:", error);
        }
    }

    return {
        schedules: [],
        availability: [],
        requests: []
    };
}

const appData = loadData();

/**
 * Saves the current application data to browser local storage.
 */
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

/**
 * Generates a random identifier for schedules,
 * availability submissions, and employee requests.
 * @returns {string} Generated identifier.
 */
function generateId() {
    if (window.crypto.randomUUID) {
        return window.crypto.randomUUID();
    }

    const values = new Uint32Array(4);
    window.crypto.getRandomValues(values);

    return Array.from(values, value =>
        value.toString(16).padStart(8, "0")
    ).join("-");
}

// Format a date without timezone conversion.
/**
 * Formats a date for display without timezone conversion.
 */
function formatDate(dateString) {
    if (!dateString) return "";

    const parts = dateString.split("-");

    if (parts.length !== 3) return dateString;

    return `${parts[1]}/${parts[2]}/${parts[0]}`;
}

// Format a 24-hour time.
/**
 * Converts a 24-hour time into a 12-hour display format.
 */
function formatTime(timeString) {
    if (!timeString) return "";

    const [hours, minutes] = timeString.split(":").map(Number);

    const period = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

// Prevent user-entered text from being interpreted as HTML.
/**
 * Escapes special HTML characters in user-entered text.
 */
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}

// Create a card for displaying information.
/**
 * Creates an HTML card for displaying information.
 */
function createCard(content) {
    return `<div class="card">${content}</div>`;
}

// LOGIN AND LOGOUT

/**
 * Opens the selected prototype dashboard and identifies the employee by name.
 */
function login(role) {
    if (role !== "employee" && role !== "manager") {
        return;
    }
    if (role === "employee") {
        const employeeName = document
            .getElementById("login-employee-name")
            .value.trim();

        if (!employeeName) {
            alert("Please enter your employee name.");
            return;
        }

        currentEmployee = employeeName;
    } else {
        currentEmployee = null;
    }

    currentRole = role;

    document.getElementById("login-section").style.display = "none";

    document.getElementById("employee-dashboard").style.display =
        role === "employee" ? "block" : "none";

    document.getElementById("manager-dashboard").style.display =
        role === "manager" ? "block" : "none";

    renderAll();
}

/**
 * Clears the current session and returns to the login screen.
 */
function logout() {
    currentRole = null;
    currentEmployee = null;
    document.getElementById("login-employee-name").value = "";

    document.getElementById("login-section").style.display = "block";
    document.getElementById("employee-dashboard").style.display = "none";
    document.getElementById("manager-dashboard").style.display = "none";
}

// EMPLOYEE SCHEDULE

/**
 * Displays shifts assigned to the current employee.
 */
function renderEmployeeSchedule() {
    const container = document.getElementById("employee-schedule");

    const shifts = appData.schedules
        .filter(shift =>
            currentEmployee !== null &&
    shift.employee.trim().toLowerCase() ===
    currentEmployee.trim().toLowerCase()
        )
        .sort((a, b) => a.date.localeCompare(b.date));

    if (shifts.length === 0) {
        container.innerHTML = "<p>No shifts have been assigned yet.</p>";
        return;
    }

    container.innerHTML = shifts.map(shift => createCard(`
        <p><strong>Date:</strong> ${formatDate(shift.date)}</p>
        <p><strong>Time:</strong>
            ${formatTime(shift.start)} - ${formatTime(shift.end)}
        </p>
    `)).join("");
}

// MANAGER SCHEDULE

/**
 * Displays all scheduled employee shifts.
 */
function renderManagerSchedule() {
    const container = document.getElementById("manager-schedule");

    const shifts = [...appData.schedules]
        .sort((a, b) => a.date.localeCompare(b.date));

    if (shifts.length === 0) {
        container.innerHTML = "<p>No employee shifts have been created.</p>";
        return;
    }

    container.innerHTML = shifts.map(shift => createCard(`
        <p><strong>Employee:</strong> ${escapeHTML(shift.employee)}</p>
        <p><strong>Date:</strong> ${formatDate(shift.date)}</p>
        <p><strong>Time:</strong>
            ${formatTime(shift.start)} - ${formatTime(shift.end)}
        </p>
    `)).join("");
}

// EMPLOYEE AVAILABILITY

/**
 * Displays employee availability submissions.
 */
function renderManagerAvailability() {
    const container = document.getElementById("manager-availability");

    if (appData.availability.length === 0) {
        container.innerHTML = "<p>No availability has been submitted.</p>";
        return;
    }

    container.innerHTML = appData.availability.map(item => createCard(`
        <p><strong>Employee:</strong> ${escapeHTML(item.employee)}</p>
        <p><strong>Date:</strong> ${formatDate(item.date)}</p>
        <p><strong>Available From:</strong> ${formatTime(item.time)}</p>
    `)).join("");
}

// EMPLOYEE REQUESTS

/**
 * Displays requests and statuses for the current employee.
 */
function renderEmployeeRequests() {
    const container = document.getElementById("employee-requests");

    const requests = appData.requests.filter(
        request =>
            currentEmployee !== null &&
    request.employee.trim().toLowerCase() ===
    currentEmployee.trim().toLowerCase()
    );

    if (requests.length === 0) {
        container.innerHTML = "<p>You have not submitted any requests.</p>";
        return;
    }

    container.innerHTML = requests.map(request => createCard(`
        <p><strong>Type:</strong> ${escapeHTML(request.type)}</p>
        <p><strong>Date:</strong> ${formatDate(request.date)}</p>
        <p><strong>Reason:</strong> ${escapeHTML(request.reason)}</p>
        <p>
            <strong>Status:</strong>
            <span class="status ${request.status.toLowerCase()}">
                ${escapeHTML(request.status)}
            </span>
        </p>
    `)).join("");
}

// MANAGER REQUESTS

/**
 * Displays employee requests and approval controls.
 */
function renderManagerRequests() {
    const container = document.getElementById("manager-requests");

    if (appData.requests.length === 0) {
        container.innerHTML = "<p>No employee requests have been submitted.</p>";
        return;
    }

    container.innerHTML = "";

    appData.requests.forEach(request => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <p><strong>Employee:</strong> ${escapeHTML(request.employee)}</p>
            <p><strong>Type:</strong> ${escapeHTML(request.type)}</p>
            <p><strong>Date:</strong> ${formatDate(request.date)}</p>
            <p><strong>Reason:</strong> ${escapeHTML(request.reason)}</p>
            <p>
                <strong>Status:</strong>
                <span class="status ${request.status.toLowerCase()}">
                    ${escapeHTML(request.status)}
                </span>
            </p>
        `;

        if (request.status === "Pending") {
            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.className = "approve-btn";

            approveButton.addEventListener("click", () => {
                updateRequestStatus(request.id, "Approved");
            });

            const denyButton = document.createElement("button");
            denyButton.textContent = "Deny";
            denyButton.className = "deny-btn";

            denyButton.addEventListener("click", () => {
                updateRequestStatus(request.id, "Denied");
            });

            card.appendChild(approveButton);
            card.appendChild(denyButton);
        }

        container.appendChild(card);
    });
}

// APPROVE OR DENY REQUESTS

/**
 * Allows a manager to approve or deny a pending request.
 */
function updateRequestStatus(requestId, status) {
    if (currentRole !== "manager") {
        return;
    }

    const request = appData.requests.find(
        item => item.id === requestId
    );

    if (!request || request.status !== "Pending") {
        return;
    }

    if (status !== "Approved" && status !== "Denied") {
        return;
    }

    request.status = status;

    saveData();
    renderAll();
}

// UPDATE ALL DASHBOARDS

/**
 * Refreshes all employee and manager dashboard sections.
 */
function renderAll() {
    renderEmployeeSchedule();
    renderManagerSchedule();
    renderManagerAvailability();
    renderEmployeeRequests();
    renderManagerRequests();
}
/**
 * Checks whether an employee already has an overlapping shift.
 *
 * @param {Array} schedules - Existing employee schedules.
 * @param {string} employee - Employee name.
 * @param {string} date - Proposed shift date.
 * @param {string} start - Proposed shift start time.
 * @param {string} end - Proposed shift end time.
 * @returns {boolean} True if a scheduling conflict exists.
 */
function hasSchedulingConflict(schedules, employee, date, start, end) {
    return schedules.some(shift =>
        shift.employee.trim().toLowerCase() ===
            employee.trim().toLowerCase() &&
        shift.date === date &&
        start < shift.end &&
        end > shift.start
    );
}

// FORM SUBMISSIONS

document.getElementById("availability-form")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        if (currentRole !== "employee") return;

        const date = document.getElementById("available-date").value;
        const time = document.getElementById("available-time").value;

        if (!date || !time) return;

        appData.availability.push({
            id: generateId(),
            employee: currentEmployee,
            date: date,
            time: time
        });

        saveData();
        renderAll();

        this.reset();
        alert("Availability submitted successfully!");
    });

document.getElementById("timeoff-form")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        if (currentRole !== "employee") return;

        const date = document.getElementById("timeoff-date").value;
        const reason = document.getElementById("timeoff-reason").value.trim();

        if (!date || !reason) return;

        appData.requests.push({
            id: generateId(),
            employee: currentEmployee,
            type: "Time Off",
            date: date,
            reason: reason,
            status: "Pending"
        });

        saveData();
        renderAll();

        this.reset();
        alert("Time-off request submitted!");
    });

document.getElementById("shiftchange-form")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        if (currentRole !== "employee") return;

        const date = document.getElementById("shift-date").value;
        const reason = document.getElementById("shift-reason").value.trim();

        if (!date || !reason) return;

        appData.requests.push({
            id: generateId(),
            employee: currentEmployee,
            type: "Shift Change",
            date: date,
            reason: reason,
            status: "Pending"
        });

        saveData();
        renderAll();

        this.reset();
        alert("Shift-change request submitted!");
    });

document.getElementById("schedule-form")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        if (currentRole !== "manager") return;

        const employee = document.getElementById("employee-name").value.trim();
        const date = document.getElementById("schedule-date").value;
        const start = document.getElementById("start-time").value;
        const end = document.getElementById("end-time").value;

        if (!employee || !date || !start || !end) {
            return;
        }

        if (end <= start) {
            alert("The shift end time must be after the start time.");
            return;
        }
        if (hasSchedulingConflict(
            appData.schedules, employee, date, start, end
        )) {
            alert("Scheduling conflict: This employee already has a shift during this time.");
            return;
        }

        appData.schedules.push({
            id: generateId(),
            employee: employee,
            date: date,
            start: start,
            end: end
        });

        saveData();
        renderAll();

        this.reset();
        alert("Employee shift created successfully!");
    });

// Initialize the application.
renderAll();
// Export functions for automated testing in Node.js.
if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        hasSchedulingConflict,
        login,
        logout,
        renderAll,
        updateRequestStatus
    };
}

