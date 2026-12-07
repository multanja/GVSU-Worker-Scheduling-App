# Requirements-to-Test Traceability Matrix

Project: GVSU Worker Scheduling App
Course: CIS 350 - Software Engineering
Release: 2
Team Members: Jasleen Multani and Braxton Wyman

## 1. Purpose

This document connects the original natural language requirements
to the automated and manual tests performed during development.

The purpose is to identify which requirements have been tested,
which are partially verified, and which require future development.

## 2. Automated Unit Tests

| Test ID | Test Description |
|---|---|
| UT01 | Detects overlapping shifts |
| UT02 | Allows back-to-back shifts |
| UT03 | Allows overlapping shifts for different employees |
| UT04 | Allows shifts on different dates |
| UT05 | Matches employee names regardless of capitalization |
| UT06 | Allows shifts when the schedule is empty |

## 3. Automated Integration Tests

| Test ID | Test Description |
|---|---|
| IT01 | Allows an employee to log in |
| IT02 | Allows a manager to log in |
| IT03 | Rejects employee login without a name |
| IT04 | Returns to the login screen after logout |
| IT05 | Clears the employee name after logout |
| IT06 | Rejects an invalid login role |
| IT07 | Creates and saves an employee shift |
| IT08 | Rejects overlapping shifts |
| IT09 | Rejects an invalid shift time |
| IT10 | Displays only the current employee's schedule |
| IT11 | Saves employee availability |
| IT12 | Submits a time-off request |
| IT13 | Submits a shift-change request |
| IT14 | Allows a manager to approve a request |
| IT15 | Allows a manager to deny a request |
| IT16 | Hides other employees' requests |

## 4. Manual Functional Tests

| Test ID | Test Description |
|---|---|
| MT01 | Open employee dashboard |
| MT02 | Submit time-off request |
| MT03 | Open manager dashboard |
| MT04 | Approve time-off request |
| MT05 | Create employee shift |
| MT06 | View assigned shift |

## 5. Verification Status Definitions

- Verified: Relevant test evidence supports the requirement.
- Partial: Some functionality exists, but the full requirement is not verified.
- Not Verified: No sufficient test evidence is available.
- Not Implemented: The required functionality is not implemented.

## 6. Requirements-to-Test Traceability Matrix

| Requirement | Use Case | Related Tests | Status |
|---|---|---|---|
| Req1 | UC-01 | IT01, IT03, MT01 | Partial |
| Req2 | UC-01 | IT02, MT03 | Partial |
| Req3 | UC-01 | None | Not Implemented |
| Req4 | UC-01 | IT03, IT06 | Partial |
| Req5 | UC-02 | IT10, MT06 | Verified |
| Req6 | UC-02 | IT10, MT06 | Partial |
| Req7 | UC-02 | IT10, MT06 | Partial |
| Req8 | UC-02 | IT07, IT10 | Partial |
| Req9 | UC-03 | IT11 | Verified |
| Req10 | UC-03 | IT11 | Verified |
| Req11 | UC-03 | None | Not Verified |
| Req12 | UC-03 | IT11 | Partial |
| Req13 | UC-04 | IT12, MT02 | Verified |
| Req14 | UC-04 | IT12, MT02 | Verified |
| Req15 | UC-04 | IT12, IT14, MT04 | Verified |
| Req16 | UC-04 | IT12, IT14, IT15 | Partial |
| Req17 | UC-05 | IT13 | Partial |
| Req18 | UC-05 | IT13 | Verified |
| Req19 | UC-05 | IT13 | Partial |
| Req20 | UC-05 | IT13, IT14, IT15 | Partial |
| Req21 | UC-06 | None | Not Implemented |
| Req22 | UC-06 | None | Not Implemented |
| Req23 | UC-06 | None | Not Implemented |
| Req24 | UC-06 | None | Not Implemented |
| Req25 | UC-07 | IT07, MT05 | Verified |
| Req26 | UC-07 | UT01-UT06, IT08 | Partial |
| Req27 | UC-07 | IT07 | Verified |
| Req28 | UC-07 | IT10, MT06 | Verified |
| Req29 | UC-08 | None | Not Implemented |
| Req30 | UC-08 | None | Not Implemented |
| Req31 | UC-08 | None | Not Implemented |
| Req32 | UC-08 | None | Not Implemented |
| Req33 | UC-09 | IT12, IT14, MT04 | Verified |
| Req34 | UC-09 | IT13 | Partial |
| Req35 | UC-09 | IT14, IT15, MT04 | Verified |
| Req36 | UC-09 | IT14, IT15 | Verified |
| Req37 | UC-10 | None | Not Implemented |
| Req38 | UC-10 | None | Not Implemented |
| Req39 | UC-10 | None | Not Implemented |
| Req40 | UC-11 | None | Not Implemented |
| Req41 | UC-11 | UT01-UT06, IT08 | Verified |
| Req42 | UC-11 | None | Not Implemented |
| Req43 | UC-11 | IT08 | Verified |
| Req44 | UC-12 | IT08 | Partial |
| Req45 | UC-12 | None | Not Implemented |
| Req46 | UC-12 | None | Not Implemented |
| Req47 | UC-12 | None | Not Implemented |
| Req48 | UC-13 | None | Not Implemented |
| Req49 | UC-13 | None | Not Implemented |
| Req50 | UC-13 | None | Not Implemented |
| Req51 | UC-14 | None | Not Implemented |
| Req52 | UC-14 | None | Not Implemented |
| Req53 | UC-14 | None | Not Implemented |
| Req54 | UC-14 | None | Not Implemented |

## 7. Additional Release 2 Verification

The following functionality was also tested during Release 2:

- Employee identification using employee names.
- Separation of employee schedules.
- Separation of employee requests.
- Rejection of overlapping employee shifts.
- Acceptance of back-to-back shifts.
- Acceptance of overlapping shifts for different employees.
- Rejection of invalid shift times.
- Clearing employee identification after logout.
- Rejection of invalid login roles.

## 8. Limitations

The current application uses browser localStorage and
name-based employee identification rather than secure GVSU
authentication.

The application does not currently provide a shared database,
payroll integration, or a complete notification system.

Passing the automated tests does not mean that all 54 original
requirements have been implemented or verified.

## 9. Assessment

The requirements-to-test traceability matrix helps identify
which parts of the original specification are supported by
the current application and its verification activities.

Automated testing improves confidence in the implemented
scheduling features and helps identify potential problems
when changes are made to the source code.

Requirements that are partially verified, not verified,
or not implemented provide a starting point for future
development and testing.