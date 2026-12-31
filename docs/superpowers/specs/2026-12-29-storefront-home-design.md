# Thiết kế Giao diện Trang chủ Nội thất — RoomVerse Storefront

- **Mục tiêu:** Biến `RoomVerse` thành một trang web nội thất đầy đủ trải nghiệm cửa hàng thông thường (xem sản phẩm, lọc danh mục, giỏ hàng tạm), đồng thời giữ **Phòng 3D**, **Đăng nhập** và **Đăng ký** gọn gàng ở **góc trên bên phải**.
- **Phong cách thẩm mỹ (`ui-ux-pro-max`):** Modern Architectural Interior — nền kem ấm (`#F7F4EF`), chữ nâu than (`#2C241E`), điểm nhấn gỗ óc chó (`#8B5E3C`), viền mềm (`#E5DDD3`), khoảng trắng thoáng.
- **Trạng thái:** Bản thiết kế chờ duyệt — **chưa sửa code giao diện**.

---

## 1. Bố cục Thanh điều hướng (Header — cố định trên cùng)

```text
[ Logo RoomVerse ]     Trang chủ  ·  Sản phẩm  ·  Không gian  ·  Liên hệ     [ 🛒 (0) ] [ Phòng 3D ] [ Đăng nhập ] [ Đăng ký ]
```

- **Bên trái:** Logo & tên **RoomVerse**.
- **Ở giữa:** Liên kết cuộn/chuyển mục cơ bản (`Trang chủ`, `Sản phẩm`, `Không gian`, `Liên hệ`).
- **Góc trên bên phải (đúng yêu cầu):**
  - Biểu tượng **Giỏ hàng** (hiện số lượng sản phẩm đang chọn).
  - Nút **`Phòng 3D`** (viền nổi bật) để mở thẳng màn hình kéo thả ghế 3D.
  - Khi chưa đăng nhập: **`Đăng nhập`** và **`Đăng ký`**.
  - Khi đã đăng nhập: **`Quản lý người dùng`** (nếu là `STAFF`/`ADMIN`) và **`Hồ sơ`**.

---

## 2. Các khối chức năng trên Trang chủ

1. **Hero Banner (Mở đầu):**
   - Tiêu đề lớn: *"Nội thất tinh giản, ướm thử ngay trong không gian 3D"*.
   - Mô tả ngắn + 2 nút: **`Khám phá sản phẩm`** và **`Thử phòng 3D ngay`**.
   - Khung ảnh/minh họa không gian phòng khách tông ấm bên phải.
2. **Danh mục nổi bật:**
   - 4 thẻ lọc nhanh: *Ghế & Sofa*, *Bàn ăn & Bàn trà*, *Kệ & Tủ gỗ*, *Đèn & Trang trí*.
   - Bấm vào danh mục sẽ tự lọc danh sách sản phẩm bên dưới.
3. **Sản phẩm nổi bật (Mock dữ liệu chuẩn bị cho API sau):**
   - Ô tìm kiếm + bộ lọc danh mục.
   - Lưới 6–8 sản phẩm nội thất (tên, kích thước `cm`, giá VNĐ, màu sắc, nút **`Thêm vào giỏ`** và **`Xem 3D`**).
4. **Banner Giới thiệu Tính năng Phòng 3D:**
   - Giải thích 3 bước: *Chọn mẫu nội thất → Kéo thả trong phòng 3D → Lưu bản thiết kế*.
5. **Cam kết dịch vụ:**
   - 4 thẻ ngắn: *Gỗ tự nhiên chọn lọc*, *Bảo hành 24 tháng*, *Giao & lắp đặt tận nơi*, *Đổi trả 14 ngày*.
6. **Footer:**
   - Thông tin thương hiệu RoomVerse, liên kết nhanh, địa chỉ showroom, liên hệ.
7. **Ngăn kéo Giỏ hàng (Cart Drawer):**
   - Trượt từ bên phải khi bấm biểu tượng 🛒: tăng/giảm số lượng, xóa món, tự tính tạm tính VNĐ (mock client-side, sẽ nối API `carts` ở sprint sau).

---

## 3. Kế hoạch triển khai

1. **Tạo `frontend/src/features/storefront/HomePage.tsx`** (chứa dữ liệu sản phẩm mẫu, bộ lọc danh mục, giỏ hàng drawer và đầy đủ 6 section trên).
2. **Cập nhật `frontend/src/App.tsx`** để đưa thanh Header mới (`Phòng 3D`, `Đăng nhập`, `Đăng ký` ở góc trên bên phải) và đặt `Trang chủ` làm màn hình mặc định.
3. **Chạy `npm.cmd run build`** kiểm tra không lỗi TypeScript/Vite.
4. Dừng lại để bạn xem trực tiếp trên `http://localhost:5173` và duyệt.
