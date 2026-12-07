import {
    describe,
    it,
    expect,
    beforeAll,
    beforeEach,
    vi
} from "vitest";

import { readFileSync } from "node:fs";

let app;

beforeAll(async () => {
    const html = readFileSync("index.html", "utf8");
    document.documentElement.innerHTML = html;
    localStorage.clear();

    vi.spyOn(window, "alert").mockImplementation(() => {});

    const imported = await import("../script.js");
    app = imported.default;
});

beforeEach(() => {
    app.logout();
    vi.clearAllMocks();
});

describe("Application Integration Testing", () => {

    it("allows an employee to log in", () => {
        document.getElementById("login-employee-name").value = "Emma";

        app.login("employee");

        expect(
            document.getElementById("employee-dashboard").style.display
        ).toBe("block");

        expect(
            document.getElementById("manager-dashboard").style.display
        ).toBe("none");
    });

    it("allows a manager to log in", () => {
        app.login("manager");

        expect(
            document.getElementById("manager-dashboard").style.display
        ).toBe("block");

        expect(
            document.getElementById("employee-dashboard").style.display
        ).toBe("none");
    });

    it("rejects employee login without a name", () => {
        document.getElementById("login-employee-name").value = "";

        app.login("employee");

        expect(window.alert).toHaveBeenCalledWith(
            "Please enter your employee name."
        );

        expect(
            document.getElementById("login-section").style.display
        ).toBe("block");
    });

    it("returns to the login screen after logout", () => {
        app.login("manager");
        app.logout();

        expect(
            document.getElementById("login-section").style.display
        ).toBe("block");

        expect(
            document.getElementById("manager-dashboard").style.display
        ).toBe("none");

        expect(
            document.getElementById("employee-dashboard").style.display
        ).toBe("none");
    });

    it("clears the employee name after logout", () => {
        document.getElementById("login-employee-name").value = "Emma";

        app.login("employee");
        app.logout();

        expect(
            document.getElementById("login-employee-name").value
        ).toBe("");
    });

    it("rejects an invalid login role", () => {
        app.login("invalid");

        expect(
            document.getElementById("login-section").style.display
        ).toBe("block");
    });
});
// Helper functions for form submission and saved data.
function setValue(id, value) {
    document.getElementById(id).value = value;
}

function submitForm(id) {
    document.getElementById(id).dispatchEvent(
        new Event("submit", {
            bubbles: true,
            cancelable: true
        })
    );
}

function getSavedData() {
    return JSON.parse(
        localStorage.getItem("gvsu_worker_scheduling_v1")
    );
}

function loginEmployee(name) {
    app.logout();
    setValue("login-employee-name", name);
    app.login("employee");
}

function createShift(employee, date, start, end) {
    setValue("employee-name", employee);
    setValue("schedule-date", date);
    setValue("start-time", start);
    setValue("end-time", end);
    submitForm("schedule-form");
}

describe("Scheduling and Request Integration", () => {

    it("creates and saves an employee shift", () => {
        app.login("manager");

        createShift(
            "Emma", "2026-12-20", "09:00", "12:00"
        );

        expect(getSavedData().schedules).toContainEqual(
            expect.objectContaining({
                employee: "Emma",
                date: "2026-12-20",
                start: "09:00",
                end: "12:00"
            })
        );

        expect(window.alert).toHaveBeenCalledWith(
            "Employee shift created successfully!"
        );
    });

    it("rejects overlapping shifts", () => {
        app.login("manager");

        createShift(
            "Conflict Test", "2026-12-21", "09:00", "12:00"
        );

        const count = getSavedData().schedules.length;

        createShift(
            "Conflict Test", "2026-12-21", "10:00", "13:00"
        );

        expect(getSavedData().schedules.length).toBe(count);

        expect(window.alert).toHaveBeenCalledWith(
            "Scheduling conflict: This employee already has a shift during this time."
        );
    });

    it("rejects an invalid shift time", () => {
        app.login("manager");

        createShift(
            "Emma", "2026-12-22", "12:00", "09:00"
        );

        expect(window.alert).toHaveBeenCalledWith(
            "The shift end time must be after the start time."
        );
    });

    it("displays only the current employee's schedule", () => {
        app.login("manager");

        createShift(
            "Schedule Test A", "2026-12-23", "09:00", "12:00"
        );

        createShift(
            "Schedule Test B", "2026-12-24", "10:00", "14:00"
        );

        loginEmployee("schedule test a");

        const schedule = document.getElementById(
            "employee-schedule"
        ).textContent;

        expect(schedule).toContain("12/23/2026");
        expect(schedule).not.toContain("12/24/2026");
    });

    it("saves employee availability", () => {
        loginEmployee("Emma");

        setValue("available-date", "2026-12-21");
        setValue("available-time", "10:00");

        submitForm("availability-form");

        expect(getSavedData().availability).toContainEqual(
            expect.objectContaining({
                employee: "Emma",
                date: "2026-12-21",
                time: "10:00"
            })
        );

        expect(window.alert).toHaveBeenCalledWith(
            "Availability submitted successfully!"
        );
    });

    it("submits a time-off request", () => {
        loginEmployee("Emma");

        setValue("timeoff-date", "2026-12-22");
        setValue("timeoff-reason", "Family commitment");

        submitForm("timeoff-form");

        expect(getSavedData().requests).toContainEqual(
            expect.objectContaining({
                employee: "Emma",
                type: "Time Off",
                reason: "Family commitment",
                status: "Pending"
            })
        );
    });

    it("submits a shift-change request", () => {
        loginEmployee("Alex");

        setValue("shift-date", "2026-12-23");
        setValue("shift-reason", "Class conflict");

        submitForm("shiftchange-form");

        expect(getSavedData().requests).toContainEqual(
            expect.objectContaining({
                employee: "Alex",
                type: "Shift Change",
                reason: "Class conflict",
                status: "Pending"
            })
        );
    });

    it("allows a manager to approve a request", () => {
        loginEmployee("Approval Test");

        setValue("timeoff-date", "2026-12-25");
        setValue("timeoff-reason", "Holiday");

        submitForm("timeoff-form");

        const request = getSavedData().requests.find(
            item => item.employee === "Approval Test"
        );

        app.logout();
        app.login("manager");

        app.updateRequestStatus(request.id, "Approved");

        const updated = getSavedData().requests.find(
            item => item.id === request.id
        );

        expect(updated.status).toBe("Approved");

        loginEmployee("Approval Test");

        expect(
            document.getElementById("employee-requests").textContent
        ).toContain("Approved");
    });

    it("allows a manager to deny a request", () => {
        loginEmployee("Denial Test");

        setValue("timeoff-date", "2026-12-26");
        setValue("timeoff-reason", "Personal plans");

        submitForm("timeoff-form");

        const request = getSavedData().requests.find(
            item => item.employee === "Denial Test"
        );

        app.logout();
        app.login("manager");

        app.updateRequestStatus(request.id, "Denied");

        const updated = getSavedData().requests.find(
            item => item.id === request.id
        );

        expect(updated.status).toBe("Denied");
    });

    it("hides other employees' requests", () => {
        loginEmployee("Request Test A");

        setValue("timeoff-date", "2026-12-27");
        setValue("timeoff-reason", "Private appointment");

        submitForm("timeoff-form");

        loginEmployee("Request Test B");

        const requests = document.getElementById(
            "employee-requests"
        ).textContent;

        expect(requests).not.toContain("Private appointment");
        expect(requests).toContain(
            "You have not submitted any requests."
        );
    });
});