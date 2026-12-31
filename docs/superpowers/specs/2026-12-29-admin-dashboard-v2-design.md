# Đề xuất nâng cấp Trang Quản trị (Admin v2) — THANH NỘI THẤT

- **Mục tiêu:** Đồng bộ 100% bảng màu của trang Admin với Trang chủ **THANH NỘI THẤT** và bổ sung các chức năng quản trị thực tế hơn.
- **Trạng thái:** Bản đề xuất chờ duyệt — **chưa sửa code**.

---

## 1. Đồng bộ bảng màu Trang Admin theo Trang chủ

| Thành phần | Màu cũ (RoomVerse) | Màu mới (THANH NỘI THẤT) |
|---|---|---|
| Nền tổng thể | `#F7F4EF` | **`#FAF7F2`** (kem ấm) |
| Sidebar / Chữ chính | `#2C241E` | **`#2E2620`** (nâu đậm) |
| Nút chính / Điểm nhấn | `#8B5E3C` | **`#B5562F`** (đất nung, hover `#984523`) |
| Badge còn hàng / 3D / Tích cực | `emerald` | **`#6B7559`** (xanh rêu) |
| Viền thẻ / Divider | `#E5DDD3` | **`#E7E0D6`** (cát nhạt) |
| Tên thương hiệu ở Sidebar | `RoomVerse` | **`THANH NỘI THẤT`** |

---

## 2. Đề xuất các chức năng bổ sung cho Trang Admin

Bạn chọn những mục muốn làm (hoặc duyệt tất cả):

### A. Thêm / Sửa sản phẩm mới *(Ưu tiên cao — nối API thật)*
- Form modal **Thêm sản phẩm** (tên, danh mục, giá, kích thước `Rộng/Sâu/Cao cm`, chất liệu, màu, link ảnh, số lượng tồn ban đầu, tùy chọn có mô hình 3D).
- Nút **Sửa nhanh** giá bán và trạng thái hiển thị trực tiếp từ bảng **Sản phẩm & Kho**.

### B. Quản lý mô hình 3D (`model_assets`) *(Ưu tiên cao — đúng thế mạnh dự án)*
- Hiển thị danh sách 10 mô hình 3D hiện có: tên sản phẩm, định dạng (`GLB`), giấy phép (`CC0`), dung lượng, nút **Xem trước 3D** ngay trong modal (`FurnitureModel3D`).
- Form gắn/cập nhật URL mô hình `.glb` và `default_scale` cho sản phẩm chưa có 3D.

### C. Lọc & Cảnh báo tồn kho thông minh *(Dễ làm, hiệu quả ngay)*
- Tab lọc nhanh trong **Sản phẩm & Kho**: `Tất cả (20)` · `Có 3D (10)` · `Sắp hết (≤ 4)` · `Hết hàng (0)`.
- Nút **Xuất CSV** danh sách tồn kho hiện tại để gửi bộ phận kho/báo cáo đồ án.

### D. Chi tiết đơn hàng & đổi trạng thái *(Hiện dùng mock, sẵn sàng nối API sau)*
- Bấm vào 1 đơn hàng mở ngăn kéo xem danh sách món, địa chỉ giao, phương thức thanh toán (`COD` / `VietQR` / `Ví` / `Thẻ`).
- Đổi trạng thái đơn (`PENDING → CONFIRMED → SHIPPING → COMPLETED / CANCELLED`) cập nhật ngay trên giao diện.

### E. Tổng quan nâng cao & Cài đặt cửa hàng
- Chọn kỳ xem doanh thu (`7 ngày` / `30 ngày` / `6 tháng`).
- Trang **Cài đặt** nhỏ: tên cửa hàng, hotline, địa chỉ showroom, phí giao hàng mặc định, ngưỡng cảnh báo sắp hết kho.

---

## 3. Kế hoạch triển khai sau khi duyệt
1. Đổi toàn bộ màu sắc & thương hiệu `AdminDashboardPage.tsx` (và `AuthPages.tsx` phần `UserManagementPanel`) sang bộ màu `#FAF7F2` / `#2E2620` / `#B5562F` / `#6B7559` / `#E7E0D6`.
2. Bổ sung các chức năng bạn chọn ở mục 2 (nối API thật cho phần Sản phẩm & Kho / Mô hình 3D).
3. Chạy `mvnw.cmd test-compile` (nếu sửa backend) và `npm.cmd run build` để kiểm chứng.
