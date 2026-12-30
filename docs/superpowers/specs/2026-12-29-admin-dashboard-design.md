# Thiết kế Trang Quản trị (Admin Dashboard) — RoomVerse

- **Mục tiêu:** Tách riêng giao diện quản trị độc lập cho `ADMIN`. Khi `ADMIN` đăng nhập sẽ tự động vào thẳng trang quản trị, có nút **`Về trang chủ`** ở thanh trên cùng để xem giao diện cửa hàng bất kỳ lúc nào.
- **Trạng thái:** Bản thiết kế chờ duyệt — **chưa viết code**.

---

## 1. Luồng điều hướng sau khi đăng nhập

| Vai trò | Điều hướng mặc định | Truy cập trang Admin |
|---|---|---|
| `CUSTOMER` *(Người dùng)* | Trang chủ cửa hàng (`home`) | Không thấy, không vào được (`403` nếu gọi API admin) |
| `ADMIN` *(Quản trị)* | **Trang Quản trị (`admin`)** | Toàn quyền + có nút **`Về trang chủ`** trên thanh topbar |

---

## 2. Bố cục Trang Quản trị (Sidebar trái + Topbar trên)

```text
+--------------------+--------------------------------------------------------+
| RoomVerse Admin    | [← Về trang chủ]            [Avatar: Quản trị · Đăng xuất] |
|                    +--------------------------------------------------------+
| • Tổng quan        |                                                        |
| • Doanh thu        |                 NỘI DUNG MỤC ĐANG CHỌN                 |
| • Đơn hàng         |                                                        |
| • Tài khoản        |                                                        |
| • Sản phẩm & Kho   |                                                        |
| • Bản thiết kế 3D  |                                                        |
+--------------------+--------------------------------------------------------+
```

- **Tông màu đồng bộ RoomVerse:** Sidebar nâu than (`#2C241E`), điểm nhấn gỗ óc chó (`#8B5E3C`), nền nội dung kem ấm (`#F7F4EF`), card trắng viền mềm (`#E5DDD3`).

---

## 3. Chi tiết các mục chức năng

### 3.1. Tổng quan (`overview`)
- **4 thẻ KPI:** Doanh thu tháng, Tổng đơn hàng, Tổng tài khoản *(lấy số thật từ `GET /api/admin/users`)*, Sản phẩm sắp hết kho.
- **Biểu đồ cột Doanh thu 6 tháng gần nhất** (mock trực quan, không cần cài thêm thư viện chart nặng).
- **Danh sách đơn hàng gần đây** (5 đơn mới nhất).

### 3.2. Doanh thu (`revenue`)
- Tổng doanh thu theo kỳ (Tuần / Tháng / Quý).
- Biểu đồ so sánh doanh thu + tỷ trọng theo danh mục (*Ghế & Sofa, Bàn ăn & Bàn trà, Kệ & Tủ gỗ, Đèn & Trang trí*).
- *Lưu ý:* Hiện dùng dữ liệu mẫu; sẽ nối API thật khi hoàn thiện phân hệ đơn hàng.

### 3.3. Đơn hàng (`orders`)
- Bộ lọc theo trạng thái (`Tất cả`, `PENDING`, `CONFIRMED`, `SHIPPING`, `COMPLETED`, `CANCELLED`).
- Bảng đơn hàng: Mã đơn, Khách hàng, Số sản phẩm, Tổng tiền, Trạng thái, Ngày tạo.

### 3.4. Tài khoản (`users`) — **Nối API thật**
- Tải danh sách người dùng trực tiếp từ MySQL (`GET /api/admin/users`).
- Ô tìm kiếm theo tên/email + lọc theo vai trò (`CUSTOMER`, `ADMIN`).
- Dropdown đổi vai trò (`PATCH /api/admin/users/{id}/role`) cho **`ADMIN`** (tự khóa dòng của chính mình để tránh mất quyền).

### 3.5. Sản phẩm & Kho (`products`)
- Bảng sản phẩm (dùng chung dữ liệu `STOREFRONT_PRODUCTS`), cột giá, kích thước, tồn kho giả lập, cảnh báo *Sắp hết hàng*.

### 3.6. Bản thiết kế 3D (`blueprints`)
- Thống kê phòng mẫu đang hoạt động (`Phong khach mau POC`) kèm nút mở thẳng trình chỉnh sửa **`Phòng 3D`**.

---

## 4. Kế hoạch triển khai

1. **Bỏ vai trò `STAFF`:** cập nhật Backend (`Role.java`, `AdminUserController.java`, `SeedUsersRunner.java`) và Frontend (`types.ts`, `AuthPages.tsx`, `App.tsx`) chỉ còn **`CUSTOMER`** và **`ADMIN`**.
2. Tạo `frontend/src/features/admin/AdminDashboardPage.tsx` gồm đầy đủ Sidebar, Topbar (có nút **`Về trang chủ`**), và 6 mục chức năng trên.
3. Cập nhật `frontend/src/App.tsx`:
   - Thêm tab `'admin'`.
   - Khi đăng nhập với role `ADMIN` → tự động vào `'admin'`.
   - Trong menu avatar (nếu đang xem Trang chủ bằng tài khoản `ADMIN`) có mục **`Trang quản trị`**.
4. Chạy `mvnw.cmd test-compile` (backend) và `npm.cmd run build` (frontend).
5. Dừng lại để bạn test trực tiếp và duyệt.
