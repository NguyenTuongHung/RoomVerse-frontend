# Thiết kế chi tiết sâu hơn cho các chức năng con — Trang Admin THANH NỘI THẤT

- **Mục tiêu:** Nâng cấp từng mục con trong Trang Admin từ mức "cơ bản đủ dùng" lên mức **đẹp, khoa học, nhiều thông tin hữu ích để ra quyết định**.
- **Trạng thái:** Bản thiết kế chờ duyệt — **chưa sửa code**.

---

## 1. Tổng quan (`overview`)
- **Bảng tóm tắt nhanh 2 cột bên dưới biểu đồ:**
  - *5 đơn hàng mới nhất* (mã đơn, khách, tổng tiền, trạng thái, bấm xem nhanh chi tiết).
  - *Sản phẩm cần nhập thêm* (sắp hết / hết hàng kèm nút **`Nhập kho`** chuyển thẳng sang `Sản phẩm & Kho`).
- **Hiệu ứng hover trên cột biểu đồ** hiển thị tooltip số tiền chính xác (VNĐ).

## 2. Doanh thu (`revenue`)
- **3 thẻ chỉ số kinh doanh:** Doanh thu thuần, Giá trị đơn trung bình (`AOV`), Tỷ lệ hoàn tất đơn (`%`).
- **Phân bổ theo phương thức thanh toán:** `VietQR` · `COD` · `Ví điện tử` · `Thẻ` (thanh tiến trình ngang tỉ lệ %).
- **So sánh kỳ trước (`+16.8%` / `-2.1%`)** ở bảng danh mục.

## 3. Đơn hàng (`orders`)
- **Ô tìm kiếm** theo mã đơn / tên khách / SĐT.
- **Thẻ đếm nhanh** theo trạng thái (`Tất cả`, `PENDING`, `CONFIRMED`, `SHIPPING`, `COMPLETED`, `CANCELLED`).
- **Timeline tiến trình xử lý** trong ngăn kéo Chi tiết đơn hàng (`Đặt hàng → Xác nhận → Đang giao → Hoàn tất`).
- **Ghi chú nội bộ** của Admin cho từng đơn.

## 4. Sản phẩm & Kho (`products`)
- **Ô tìm kiếm** theo tên / SKU / chất liệu + **Lọc theo danh mục**.
- **Thống kê giá trị tồn kho** (tổng số lượng SP còn lại trong kho, tổng giá trị ước tính `∑ giá × tồn`).
- **Sắp xếp cột** (giá tăng/giảm, tồn kho ít nhất trước để ưu tiên nhập).
- Hiển thị rõ **tổng tồn / đang giữ (`reserved`) / khả dụng (`available`)**.

## 5. Mô hình 3D (`models3d`)
- **Thanh tiến độ phủ 3D:** `10 / 20 sản phẩm đã có mô hình 3D (50%)`.
- **Bộ lọc:** `Đã có 3D` / `Chưa có 3D` (giúp Admin biết ngay sản phẩm nào cần bổ sung file `.glb`).
- **Hiển thị thông tin kỹ thuật:** định dạng, giấy phép (`CC0`), đường dẫn file `.glb`, kích thước chuẩn (`R×S×C cm`).

## 6. Cài đặt (`settings`)
- Chia rõ 3 nhóm thẻ gọn gàng: **Thông tin thương hiệu**, **Vận chuyển & Thanh toán** (bật/tắt COD, VietQR, Ví, Thẻ), **Cảnh báo kho**.
- Nút **Khôi phục mặc định**.

---

## Kế hoạch thực hiện sau khi duyệt
1. Nâng cấp `frontend/src/features/admin/AdminDashboardPage.tsx` (giữ nguyên toàn bộ API MySQL thật hiện có).
2. Chạy `npm.cmd run build` kiểm tra không lỗi TypeScript/Vite.
