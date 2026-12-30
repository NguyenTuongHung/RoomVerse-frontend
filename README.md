# RoomVerse Frontend

Giao diện web cho dự án **RoomVerse** (nền tảng thương mại điện tử nội thất kết hợp trình thiết kế phòng 3D), xây dựng bằng **React 19 + TypeScript 6 (`strict: true`) + Vite 8 + Tailwind CSS v4** cùng bộ thư viện 3D **Three.js / React Three Fiber**.

> Repository này độc lập hoàn toàn với `../backend`.

## 1. Công cụ & Môi trường

- **Node.js** (khuyến nghị bản LTS mới; đã kiểm thử với `v26.15.1`).
- **npm**: Trên Windows PowerShell có thể gặp lỗi `ExecutionPolicy` khi gọi `npm` trực tiếp (`npm.ps1`). Hãy dùng **`npm.cmd`** và **`npx.cmd`**.
- **Stack chính**:
  - UI & build: React 19, TypeScript 6, Vite 8, Tailwind CSS v4.
  - Đồ họa 3D: `three`, `@react-three/fiber`, `@react-three/drei`.

## 2. Cấu trúc thư mục hiện tại

```text
frontend/
├── public/                    # Tài nguyên tĩnh (ảnh, model 3D nếu có)
├── src/
│   ├── components/ui/         # Component giao diện dùng chung
│   ├── features/
│   │   ├── storefront/        # Trang trưng bày & duyệt sản phẩm nội thất
│   │   ├── room-editor/       # Trình thiết kế & thử nghiệm phòng 3D
│   │   ├── auth/              # Đăng nhập / đăng ký
│   │   ├── account/           # Trang tài khoản người dùng
│   │   └── admin/             # Giao diện quản trị
│   ├── lib/
│   │   ├── api-client.ts      # Wrapper gọi Backend API tập trung + lớp ApiError
│   │   └── env.ts             # Đọc & chuẩn hóa VITE_API_BASE_URL
│   ├── routes/                # Định tuyến các màn hình
│   ├── types/                 # Kiểu dữ liệu dùng chung
│   ├── App.tsx
│   ├── index.css              # Tailwind CSS v4 (@import "tailwindcss";)
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example               # Mẫu biến môi trường (copy thành .env.local)
├── index.html
├── package.json
├── tsconfig.app.json          # strict: true, erasableSyntaxOnly: true
└── vite.config.ts             # @vitejs/plugin-react + @tailwindcss/vite
```

## 3. Biến môi trường & Cách chạy

Copy `.env.example` thành `.env.local` (đã nằm trong `.gitignore`):

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | URL gốc của **RoomVerse Backend** REST API. |

> **Cảnh báo bảo mật:** Mọi biến bắt đầu bằng `VITE_` đều được nhúng công khai vào mã nguồn trình duyệt. Tuyệt đối không đặt mật khẩu, private key hay API secret tại Frontend.

Các lệnh thường dùng trên PowerShell:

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

## 4. Task thiết kế & Thử nghiệm 3D

- **Trình thiết kế phòng 3D (`src/features/room-editor/`)**: thử nghiệm dựng không gian phòng bằng Three.js / React Three Fiber, thêm/di chuyển/xoay/scale nội thất 3D và đồng bộ tọa độ với API `blueprint` phía Backend.
- **Tài liệu thiết kế chung**: được quản lý bên repo `backend` tại `docs/superpowers/specs/` (gồm ERD v2, Auth/RBAC, Catalog và đề xuất nâng cấp phòng 3D `2026-12-30-photorealistic-3d-room-proposal.md`).
- **Quy tắc tài nguyên 3D**: khi đưa file `.glb` / `.gltf` vào `public/`, chỉ dùng file dung lượng nhỏ có giấy phép rõ ràng (`CC0` hoặc `CC-BY`) và ghi nguồn trong tài liệu / bảng `model_assets`.

## 5. Quy tắc đặt tên

- **Component file**: `PascalCase.tsx` (`StatusBadge.tsx`).
- **Module / helper / hook**: `kebab-case.ts` (`api-client.ts`, `env.ts`).
- **Biến môi trường**: bắt đầu bằng `VITE_` + `UPPER_SNAKE_CASE`.
- **TypeScript**: bật `strict: true` và `erasableSyntaxOnly: true`.
- **Tailwind CSS v4**: cấu hình CSS-first trong `src/index.css` bằng `@import "tailwindcss";` và `@theme {}`.
- **Commit message**: `loại(chức năng): nội dung` (ví dụ: `feat(room-editor): ...`, `docs(readme): ...`).
