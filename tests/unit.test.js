import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";

let hasSchedulingConflict;

beforeAll(async () => {
    const html = readFileSync("index.html", "utf8");
    document.documentElement.innerHTML = html;
    localStorage.clear();

    const app = await import("../script.js");
    hasSchedulingConflict = app.default.hasSchedulingConflict;
});

describe("Scheduling Conflict Detection", () => {
    const schedules = [
        {
            employee: "Emma",
            date: "2026-12-20",
            start: "09:00",
            end: "12:00"
        }
    ];

    it("detects overlapping shifts", () => {
        expect(
            hasSchedulingConflict(
                schedules, "Emma", "2026-12-20",
                "10:00", "13:00"
            )
        ).toBe(true);
    });

    it("allows back-to-back shifts", () => {
        expect(
            hasSchedulingConflict(
                schedules, "Emma", "2026-12-20",
                "12:00", "14:00"
            )
        ).toBe(false);
    });

    it("allows overlapping shifts for different employees", () => {
        expect(
            hasSchedulingConflict(
                schedules, "Alex", "2026-12-20",
                "10:00", "13:00"
            )
        ).toBe(false);
    });

    it("allows shifts on different dates", () => {
        expect(
            hasSchedulingConflict(
                schedules, "Emma", "2026-12-21",
                "09:00", "12:00"
            )
        ).toBe(false);
    });

    it("matches employee names regardless of capitalization", () => {
        expect(
            hasSchedulingConflict(
                schedules, "emma", "2026-12-20",
                "10:00", "11:00"
            )
        ).toBe(true);
    });

    it("allows shifts when the schedule is empty", () => {
        expect(
            hasSchedulingConflict(
                [], "Emma", "2026-12-20",
                "09:00", "12:00"
            )
        ).toBe(false);
    });
});