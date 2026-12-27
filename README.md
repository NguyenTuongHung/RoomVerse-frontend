# Frontend — React + TypeScript + Vite + Tailwind CSS v4 Skeleton

Bộ khung khởi tạo **React 19 + TypeScript (`strict: true`) + Vite 8 + Tailwind CSS v4**, tổ chức theo mô hình **feature-based** (`components/ui/`, `features/`, `lib/`, `routes/`, `types/`).

> Repository này độc lập hoàn toàn với `../backend`. Thư mục cha `D:\Projects\my-project` không chứa `.git`.

## 1. Yêu cầu môi trường

- **Node.js** (đã kiểm thử với `v26.15.1`).
- **npm**: Trên Windows PowerShell có thể gặp lỗi `ExecutionPolicy` khi gọi `npm` trực tiếp (`npm.ps1`). Hãy dùng **`npm.cmd`** và **`npx.cmd`** (hoặc tự cấp quyền `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` nếu muốn).

## 2. Cấu trúc thư mục

```text
frontend/
├── docs/superpowers/        # Tài liệu thiết kế (specs) và kế hoạch (plans)
├── public/
├── src/
│   ├── components/ui/       # Component giao diện dùng chung
│   ├── features/            # Thêm thư mục mới theo từng tính năng nghiệp vụ
│   ├── lib/
│   │   ├── api-client.ts    # Wrapper gọi API tập trung + lớp ApiError
│   │   └── env.ts           # Đọc & chuẩn hóa VITE_API_BASE_URL
│   ├── routes/              # Chỗ dành sẵn khi tích hợp routing
│   ├── types/
│   │   └── api.ts           # Kiểu ApiResponse, ApiErrorPayload, HealthStatus
│   ├── App.tsx              # Màn hình smoke-check gọi GET /api/v1/health
│   ├── index.css            # Tailwind CSS v4 (@import "tailwindcss";)
│   ├── main.tsx             # Mount React root
│   └── vite-env.d.ts        # Khai báo kiểu biến môi trường VITE_*
├── .env.example             # Mẫu biến môi trường (copy thành .env.local)
├── index.html
├── package.json
├── tsconfig.app.json        # strict: true, erasableSyntaxOnly: true
└── vite.config.ts           # @vitejs/plugin-react + @tailwindcss/vite
```

## 3. Biến môi trường

Copy `.env.example` thành `.env.local` (đã nằm trong `.gitignore`):

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | URL gốc của Backend REST API. |

> **Cảnh báo bảo mật:** Mọi biến bắt đầu bằng `VITE_` đều được nhúng công khai vào mã nguồn trình duyệt. Tuyệt đối không đặt mật khẩu, private key hay API secret tại Frontend.

## 4. Lệnh thường dùng (PowerShell)

```powershell
# Cài dependencies (nếu mới clone repo)
npm.cmd install

# Chạy dev server (http://localhost:5173)
npm.cmd run dev

# Kiểm tra lint (ESLint)
npm.cmd run lint

# Kiểm tra kiểu TypeScript strict
npx.cmd tsc -p tsconfig.app.json --noEmit

# Build production (xuất ra thư mục dist/)
npm.cmd run build

# Xem thử bản production
npm.cmd run preview
```

## 5. Quy tắc đặt tên

- **Component file**: `PascalCase.tsx` (`StatusBadge.tsx`).
- **Module / helper / hook**: `kebab-case.ts` (`api-client.ts`, `env.ts`, `use-health.ts`).
- **Biến môi trường**: luôn bắt đầu bằng `VITE_` + `UPPER_SNAKE_CASE`.
- **TypeScript**: bật `strict: true` và `erasableSyntaxOnly: true` (tránh parameter properties trong constructor).
- **Tailwind CSS v4**: cấu hình CSS-first trong `src/index.css` bằng `@import "tailwindcss";` và `@theme {}` (không dùng `tailwind.config.js`).
- **Commit message**: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`).
