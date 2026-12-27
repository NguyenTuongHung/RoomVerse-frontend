# Frontend Skeleton Design Spec

- **Ngày:** 2026-12-27
- **Trạng thái:** Đã phê duyệt & triển khai

## Mục đích & Phạm vi
- Xây dựng bộ khung SPA React + TypeScript + Vite + Tailwind CSS v4 sạch, dễ mở rộng theo cấu trúc feature (`components/ui/`, `features/`, `lib/`, `routes/`, `types/`).
- Không triển khai chức năng nghiệp vụ hay cài thừa thư viện chưa dùng (`axios`, `react-router`, `@tanstack/react-query`...).
- Chỉ cung cấp màn hình smoke-check kiểm tra kết nối tới `GET /api/v1/health` của Backend.

## Ràng buộc
- Git repository độc lập tại `D:\Projects\my-project\frontend` (nhánh `main`). Không tạo `.git` tại thư mục cha `D:\Projects\my-project`.
- Vite `8.4.5` (`react-ts`), React `19.3.1`, TypeScript `6.0.x` (`strict: true`, `erasableSyntaxOnly: true`), Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss";`).
- Dùng linter `eslint` (pure JS, thay cho `oxlint` mặc định của `create-vite v9.4.2` do Windows Application Control chặn file native `.node` của `oxlint`).
- Trên Windows PowerShell dùng `npm.cmd` / `npx.cmd` do ExecutionPolicy chặn `npm.ps1`.
- Mọi biến môi trường `VITE_*` đều công khai, tuyệt đối không lưu secret ở Frontend.

## Thiết kế module lõi
- `src/types/api.ts`: `ApiResponse<T>`, `ApiErrorPayload`, `HealthStatus` khớp hợp đồng JSON Backend.
- `src/lib/env.ts`: `getApiBaseUrl()` kiểm tra thiếu/rỗng và bỏ dấu `/` cuối dư thừa.
- `src/lib/api-client.ts`: lớp `ApiError` và hàm `apiRequest<T>()` xử lý cả lỗi mạng lẫn lỗi HTTP/non-JSON.
- `src/App.tsx`: giao diện tối giản kiểm tra `/health` và hiển thị rõ trạng thái `idle`/`loading`/`ok`/`error`.
