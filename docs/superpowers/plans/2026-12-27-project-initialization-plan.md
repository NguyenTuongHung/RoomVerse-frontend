# Project Initialization Plan (Frontend Summary)

Xem bản kế hoạch đầy đủ 6 nhiệm vụ đã duyệt trong phiên khởi tạo ngày `2026-12-27`:

1. **Task 1:** Khởi tạo Backend Spring Boot.
2. **Task 2:** Khởi tạo Frontend React + TypeScript + Vite + Tailwind CSS v4 (`npm.cmd create vite@latest . -- --template react-ts`, `@tailwindcss/vite`, `@import "tailwindcss";`, `.env.example`).
3. **Task 3:** Thiết lập cấu trúc mã nguồn (`components/ui/`, `features/`, `lib/env.ts`, `lib/api-client.ts`, `routes/`, `types/api.ts`, `App.tsx`) kèm kiểm thử `getApiBaseUrl`.
4. **Task 4:** Khởi tạo hai Git repository độc lập (`.gitignore`, `.gitattributes`, `git init -b main`, xác minh `D:\Projects\my-project\.git` không tồn tại).
5. **Task 5:** Kiểm tra lint, type-check và production build (`npm.cmd run lint`, `npx.cmd tsc -p tsconfig.app.json --noEmit`, `npm.cmd run build`).
6. **Task 6:** Tạo `README.md`, lưu `docs/superpowers/` và commit khởi tạo (`chore: initialize react typescript vite frontend skeleton`).
