# Đề xuất Tách bạch Quyền Admin / Người dùng & Nâng cấp Hồ sơ Khách hàng

- **Mục tiêu:** Phân biệt rõ trải nghiệm giữa **`ADMIN`** (quản trị, không mua hàng) và **`CUSTOMER`** (khách hàng có đầy đủ hồ sơ, lịch sử, yêu thích, bản thiết kế 3D).
- **Trạng thái:** Bản đề xuất chờ duyệt — **chưa sửa code**.

---

## 1. Tách bạch rõ giữa `ADMIN` và `CUSTOMER` trên Trang chủ

| Thành phần | Khách chưa đăng nhập / `CUSTOMER` | `ADMIN` (khi xem Trang chủ) |
|---|---|---|
| **Giỏ hàng (`🛒`) ở góc trên bên phải** | ✅ Hiển thị bình thường | ❌ **Ẩn hoàn toàn** |
| **Biểu tượng Yêu thích (`♥`) ở Header** | ✅ Hiển thị bình thường | ❌ **Ẩn hoàn toàn** |
| **Thanh báo trên đầu trang chủ** | Không có | ✅ Nhãn **`Chế độ xem Quản trị`** + nút **`← Về trang Admin`** |
| **Nút trên thẻ sản phẩm & chi tiết `PDP`** | **`Thêm vào giỏ`** / **`Báo khi có hàng`** | **`Sửa ở Admin`** (chuyển thẳng về mục *Sản phẩm & Kho*) |
| **Menu khi bấm Avatar** | Hồ sơ · Đơn hàng · Yêu thích · Phòng 3D · Đăng xuất | Trang quản trị · Hồ sơ Admin · Đăng xuất |

---

## 2. Đề xuất phát triển Menu Avatar & Trang Hồ sơ Khách hàng (5 mục con)

Khi **`CUSTOMER`** bấm vào **biểu tượng Avatar** ở góc trên bên phải:

```text
[ Avatar ] Nguyễn Văn A · CUSTOMER
----------------------------------
• Hồ sơ cá nhân
• Lịch sử đơn hàng (2)
• Sản phẩm yêu thích (3)
• Phòng 3D đã lưu (1)
• Thông báo (2)
----------------------------------
• Đăng xuất
```

Chi tiết từng tab bên trong **Trang Tài khoản Khách hàng** (giao diện Sidebar trái gọn gàng, đồng bộ bảng màu `#FAF7F2` / `#2E2620` / `#B5562F` / `#6B7559`):

### 2.1. Hồ sơ cá nhân (`profile`)
- Avatar chữ cái viết tắt tên người dùng, email, huy hiệu `CUSTOMER`.
- Cập nhật **Họ và tên** *(lưu thật qua `PUT /api/users/me` xuống MySQL)*.
- Thêm trường **Số điện thoại** và **Địa chỉ giao hàng mặc định** *(lưu tạm `localStorage`, sẵn sàng nối API sau)*.
- Khung **Đổi mật khẩu** *(giao diện form chuẩn, kiểm tra khớp mật khẩu mới)*.

### 2.2. Lịch sử đơn hàng (`orders`)
- Lọc nhanh theo trạng thái (`Tất cả`, `Đang xử lý`, `Đang giao`, `Hoàn tất`, `Đã hủy`).
- Thẻ đơn hàng kèm **timeline tiến trình**, tổng tiền VNĐ, phương thức thanh toán (`COD / VietQR / Ví / Thẻ`), danh sách món đã mua.
- Nút **`Mua lại`** (đưa toàn bộ món trong đơn cũ vào giỏ hàng).
- Tự động lưu các đơn mới vừa đặt từ **Checkout 3 bước** vào ngay danh sách lịch sử này!

### 2.3. Sản phẩm yêu thích (`wishlist`)
- Hiển thị đúng các sản phẩm người dùng đã bấm `♥` trên Trang chủ.
- Mỗi thẻ có nút **`Thêm vào giỏ`**, **`Xem 3D`** (nếu có) và **`Bỏ thích`**.
- Có trạng thái trống (Empty state) gọn gàng khi chưa thích món nào.

### 2.4. Phòng 3D đã lưu (`blueprints`)
- Hiển thị bản thiết kế **Phong khach mau POC** (kích thước `6m × 5m × 2.8m`, số vật phẩm) lấy từ API `GET /api/blueprints/1`.
- Nút **`Mở chỉnh sửa 3D`**.

### 2.5. Thông báo (`notifications`)
- Danh sách thông báo ngắn (cập nhật trạng thái đơn hàng, xác nhận đặt hàng, sản phẩm yêu thích vừa có hàng trở lại).
- Nút **`Đánh dấu đã đọc tất cả`**.

---

## 3. Kế hoạch thực hiện sau khi bạn duyệt
1. Tạo `frontend/src/features/account/UserAccountPage.tsx` gồm 5 tab trên với thiết kế đồng bộ **THANH NỘI THẤT**.
2. Cập nhật `frontend/src/App.tsx`:
   - Ẩn **`🛒`**, **`♥`** và **`Cart Drawer`** khi `role === 'ADMIN'`.
   - Thêm banner nhỏ **`Chế độ xem Quản trị`** + nút **`← Về trang Admin`** khi `ADMIN` đang ở Trang chủ.
   - Mở rộng menu **Avatar** cho `CUSTOMER` có đủ 5 mục dẫn thẳng vào từng tab.
   - Khi khách đặt hàng xong ở **Checkout 3 bước**, tự động đẩy đơn mới vào **Lịch sử đơn hàng**.
3. Cập nhật `frontend/src/features/storefront/HomePage.tsx`: truyền prop `isAdmin` để ẩn nút `Thêm vào giỏ` / `♥` khi `ADMIN` đang xem.
4. Chạy `npm.cmd run build` kiểm tra không lỗi TypeScript/Vite.
