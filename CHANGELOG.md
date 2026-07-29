# CHANGELOG — WARD PUBLIC ADMIN BOOKING & QUEUE PLATFORM

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-07-29

### Added
- **Bounded Context 01: Citizen Services:**
  - Citizen Appointment Booking Wizard (Select procedure, 30-min slot, VNeID Auth).
  - Citizen Check-in & Ticket STT-XXX Generation.
  - QR Code Validation API (`POST /api/v1/checkin/qr`).
- **Bounded Context 02: Queue Management:**
  - Officer Queue Console (Call Next, Start Service, Complete Service, Mark No-Show).
  - Public TV 4K Kiosk Display Screen for Waiting Room.
- **Bounded Context 03: Administrative Procedure Management:**
  - Procedure Catalog Management (Create, Update, Activate/Deactivate).
  - 30-min Slot Capacity & Quota Configuration.
  - National Holiday Calendar & Overrides.
- **Platform Service 01: Identity & Authorization:**
  - JWT Bearer Authentication (`POST /api/v1/auth/login`).
  - Role-Based Access Control (RBAC) & Permission Matrix (Citizen, Officer, Admin).
  - Multi-tenant Isolation Middleware (`X-Tenant-ID`).
- **Platform Service 02: Notification & Communication:**
  - Transactional Outbox Relay Polling Worker.
  - Multi-channel Providers (SMS, Email, Web In-App).
  - Dead-Letter Queue (DLQ) & Retry Policy.
- **Platform Service 03: Reporting & Analytics:**
  - Executive Dashboard Real-time KPI Widgets.
  - Hourly Attendance Trend Analysis.
  - Officer Productivity Leaderboard & CSV Report Export Center.

### Security
- RFC 9457 Problem Details for all API errors.
- Strict PII masking in structured logs.
- AST Clean Architecture boundary validation script (`scripts/validate_architecture.py`).
