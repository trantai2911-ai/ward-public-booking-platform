# 🏥 HỆ THỐNG ĐẶT LỊCH HẸN VÀ ĐIỀU PHỐI HÀNG ĐỢI DỊCH VỤ CÔNG CẤP PHƯỜNG TÍCH HỢP VNeID
### WARD PUBLIC ADMIN BOOKING & QUEUE PLATFORM (RELEASE v1.0.0)

[![Clean Architecture](https://img.shields.io/badge/Architecture-Clean%20%26%20DDD-emerald)](file:///C:/Users/User/.gemini/antigravity-ide/brain/142d7225-cceb-452c-b536-79e312b39f55/production_readiness_report.md)
[![Build Status](https://img.shields.io/badge/CI%2FCD-PASSED-brightgreen)](#-system-verification--quality-gates)
[![Version](https://img.shields.io/badge/Version-v1.0.0-blue)](#-versioning--changelog)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

Nền tảng Doanh nghiệp Đặt lịch hẹn trực tuyến và Điều phối Hàng đợi tại Trung tâm Hành chính công Cấp Phường tích hợp Xác thực Định danh Điện tử Quốc gia VNeID Mức 2 (OIDC Core Core).

---

## 🏛️ KIẾN TRÚC TỔNG THỂ (SYSTEM ARCHITECTURE)

Hệ thống được thiết kế và thi công theo chuẩn **Clean Architecture** và **Domain-Driven Design (DDD)** với 3 Bounded Contexts Nghiệp vụ độc lập và 3 Platform Services dùng chung:

- **Bounded Context 01: Citizen Services** — Quy trình 3 bước Đặt lịch hẹn công dân, Xác thực VNeID, Check-in vé STT & QR Validation.
- **Bounded Context 02: Queue Management** — Động cơ Gọi số vào Quầy tiếp đón (Call, Start, Complete, No-Show) & Màn hình Kiosk 4K Sảnh.
- **Bounded Context 03: Administrative Procedures** — Quản lý Danh mục Thủ tục, Cấu hình Năng lực Slot 30 phút & Lịch nghỉ lễ.
- **Platform Service 01: Identity & Authorization** — Xác thực JWT Bearer, Phân quyền RBAC & Cách ly Dữ liệu Multi-Tenant (`X-Tenant-ID`).
- **Platform Service 02: Notification & Outbox** — Transactional Outbox Relay Polling Worker & Tin nhắn đa kênh (SMS, Email, Web).
- **Platform Service 03: Reporting & Analytics** — Bảng Điều hành chỉ số KPI Real-time, Biểu đồ Xuất báo cáo CSV Data Streaming.

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG (QUICK START)

### 1. Yêu cầu Tiền đề (Prerequisites)
- **Python:** `^3.11`
- **Node.js:** `^20.0`
- **Docker & Docker Compose:** (cho môi trường sản xuất)

### 2. Khởi chạy Môi trường Phát triển (Development Mode)

```bash
# 1. Khởi chạy Backend FastAPI (Cwd: /apps/backend)
cd apps/backend
pip install -r requirements.txt
python -m uvicorn src.main:app --reload --port 8000

# 2. Khởi chạy Frontend React (Cwd: /apps/frontend)
cd apps/frontend
npm install
npm run dev
```

### 3. Triển khai Docker Sản xuất (Production Docker)

```bash
# Khởi chạy toàn bộ Container Stack
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## 🧪 KIỂM THỬ HỆ THỐNG (AUTOMATED TEST SUITES)

```bash
# 1. Kiểm tra Linter Ranh giới Kiến trúc Clean Architecture
python scripts/validate_architecture.py

# 2. Kiểm thử Tự động Backend (Pytest Suite)
python -m pytest apps/backend

# 3. Kiểm thử Tự động Frontend (Vitest Suite)
cd apps/frontend && npx vitest run

# 4. Kịch bản Kiểm thử Hiệu năng & Chịu tải
python scripts/verify_system_performance.py
```

---

## 📄 GIẤY PHÉP BẢN QUYỀN (LICENSE)

Dự án được phát hành theo giấy phép bản quyền [Apache License 2.0](LICENSE).
