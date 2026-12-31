# Thiết kế UI/UX E-commerce — THANH NỘI THẤT

- **Thương hiệu:** THANH NỘI THẤT
- **Khách hàng mục tiêu:** Người Việt 25–45 tuổi đang mua hoặc cải tạo nhà/căn hộ.
- **Sản phẩm:** Sofa, bàn ăn, giường, tủ, kệ, đồ trang trí.
- **Định hướng:** Hiện đại, tối giản, ấm áp, mobile-first, tải nhanh, tạo niềm tin và đặt mua nhanh.
- **Trạng thái:** Bản thiết kế hoàn chỉnh chờ duyệt — **chưa sửa code giao diện hiện tại**.

---

## 1. Sơ đồ trang (Sitemap) & Luồng mua hàng

```mermaid
flowchart TD
    Home["Trang chủ"] --> Cat["Danh mục & Bộ lọc"]
    Home --> Search["Tìm kiếm có gợi ý"]
    Home --> Room["Mua theo phòng (Khách / Ngủ / Ăn / Làm việc)"]
    Cat --> PDP["Chi tiết sản phẩm (PDP)"]
    Search --> PDP
    Room --> PDP
    PDP --> Cart["Bước 1: Giỏ hàng (Drawer / Trang)"]
    Cart --> Ship["Bước 2: Thông tin giao hàng (hỗ trợ mua không cần tài khoản)"]
    Ship --> Pay["Bước 3: Thanh toán (COD / QR / Ví / Thẻ)"]
    Pay --> Done["Xác nhận đơn hàng"]
    Home --> Acc["Tài khoản (Theo dõi đơn / Yêu thích)"]
    Acc --> PDP
```

- **Luồng mua nhanh tối đa 3 bước:** `Giỏ hàng` → `Giao hàng` → `Thanh toán` (không ép đăng ký tài khoản).
- **Kênh hỗ trợ luôn sẵn:** Nút nổi (Floating button) **Zalo / Messenger** ở góc dưới bên phải (tránh đè lên thanh "Thêm vào giỏ" trên mobile).

---

## 2. Design System

### 2.1. Bảng màu & Độ tương phản (WCAG AA)
| Token | Hex | Vai trò | Tương phản trên nền |
|---|---|---|---|
| `--bg-canvas` | `#FAF7F2` | Nền kem toàn trang | — |
| `--bg-surface` | `#FFFFFF` | Card, modal, drawer, header | — |
| `--text-primary` | `#2E2620` | Chữ tiêu đề & nội dung chính | `> 12:1` trên `#FAF7F2` (AAA) |
| `--text-muted` | `#665B52` | Mô tả phụ, metadata | `> 5.8:1` trên `#FAF7F2` (AA+) |
| `--accent-primary` | `#B5562F` | Đất nung — CTA chính, badge giảm giá | `> 4.6:1` với chữ trắng `#FFFFFF` (AA) |
| `--accent-secondary` | `#6B7559` | Xanh rêu — trạng thái còn hàng, cam kết xanh | `> 4.7:1` với chữ trắng `#FFFFFF` (AA) |
| `--border-subtle` | `#E7E0D6` | Viền mảnh, divider | — |
| `--state-error` | `#A63232` | Lỗi form, hết hàng | `> 5.5:1` trên trắng |

### 2.2. Typography (`Be Vietnam Pro` — tối ưu dấu tiếng Việt)
- **H1 (Hero):** `32px / 40px` (mobile) · `48px / 56px` (desktop), weight `600`, tracking `-0.02em`.
- **H2 (Section):** `24px / 32px` (mobile) · `32px / 40px` (desktop), weight `600`.
- **H3 (Card title):** `16px / 24px`, weight `600`.
- **Body:** `15px / 24px`, weight `400`.
- **Price:** `16px`–`20px`, weight `700`, `tabular-nums` (căn đều chữ số VNĐ).
- **Caption / Badge:** `12px / 16px`, weight `500`.

### 2.3. Nút bấm, Form & Thẻ sản phẩm
- **Vùng bấm tối thiểu:** `min-height: 44px` (`py-3 px-5`) trên mọi nút, ô lọc, icon mobile.
- **Bo góc:** `rounded-lg` (`8px`) cho nút/input, `rounded-xl` (`12px`) cho thẻ sản phẩm.
- **Đổ bóng:** rất nhẹ (`shadow-sm` mặc định, `shadow-md` khi hover).
- **Nút:**
  - *Primary:* nền `#B5562F`, chữ trắng, hover `#984523`.
  - *Secondary:* viền `#2E2620`, nền trong suốt, chữ `#2E2620`.
  - *Disabled / Hết hàng:* nền `#E7E0D6`, chữ `#8A7F75`, `cursor-not-allowed`.
- **Form input:** nền `#FFFFFF`, viền `#D8CFC3`, focus ring `#B5562F/25`, hiển thị lỗi ngay dưới ô nhập.
- **Thẻ sản phẩm:** ảnh tỉ lệ `4:5` (hover đổi sang ảnh góc thứ 2 / ảnh đặt trong phòng), badge trạng thái (`Bán chạy`, `Mới`, `Hết hàng`), tên tối đa 2 dòng, màu có sẵn (dot 14px), giá VNĐ, nút yêu thích (`♡`).

---

## 3. Giao diện từng trang (Mobile & Desktop)

### 3.1. Trang chủ (`Home`)
**Desktop:**
```text
[ THANH NỘI THẤT ]   Phòng khách · Ngủ · Ăn · Làm việc · Bộ sưu tập    [🔍] [♡] [🛒(2)] [👤]
+-----------------------------------------------------------------------------------------+
| BANNER KHÔNG GIAN THẬT (full-width, ảnh phòng khách ấm)                                 |
| "Sống ấm áp hơn trong từng góc nhỏ"   [ Mua ngay ] [ Xem theo phòng ]                   |
+-----------------------------------------------------------------------------------------+
| MUA THEO PHÒNG:   [ Phòng khách ]  [ Phòng ngủ ]  [ Phòng ăn ]  [ Làm việc ]            |
| BÁN CHẠY:         4 cột thẻ sản phẩm (hover đổi ảnh, badge, giá VNĐ)                    |
| BỘ SƯU TẬP:       2–3 block editorial lớn (vd: "Gỗ Sồi Ấm", "Tối Giản Căn Hộ")          |
| ĐÁNH GIÁ THỰC TẾ: 3 thẻ nhận xét khách hàng kèm ảnh chụp nhà thật                       |
| FOOTER:           Showroom, chính sách, liên hệ, Zalo/Messenger                         |
+-----------------------------------------------------------------------------------------+
```
**Mobile (`375px`):**
- Header gọn: `[☰]` · `THANH NỘI THẤT` · `[🔍]` `[🛒]`.
- Hero dọc (ảnh `4:3` ở trên, chữ & CTA `44px` ở dưới).
- *Mua theo phòng* trượt ngang (horizontal scroll).
- *Bán chạy* lưới `2 cột`.
- Nút nổi Zalo/Messenger ở góc dưới phải.

---

### 3.2. Danh mục & Bộ lọc (`Category`)
**Desktop:** Sidebar lọc trái (`260px`) + Lưới sản phẩm phải (`3 cột`):
- Bộ lọc: **Khoảng giá**, **Kích thước** (`Rộng / Sâu / Cao`), **Chất liệu** (*Gỗ sồi, Óc chó, Linen, Bouclé, Đá*), **Màu sắc** (swatch), **Phong cách** (*Tối giản, Bắc Âu, Japandi, Hiện đại*).
- Thanh trên lưới: tổng số kết quả, chip bộ lọc đang chọn (`Xóa tất cả`), dropdown **Sắp xếp** (*Bán chạy, Giá tăng dần, Giá giảm dần, Mới nhất*).

**Mobile:**
- Nút **`[ Lọc (3) ]`** và **`[ Sắp xếp ]`** cố định dưới header → mở Bottom Sheet toàn màn hình có nút *Áp dụng*.
- Lưới `2 cột`, lazy load ảnh (`loading="lazy"`).

---

### 3.3. Chi tiết sản phẩm (`PDP`)
**Desktop (2 cột 60/40):**
- **Trái:** Gallery ảnh nhiều góc + ảnh trong phòng (thumbnail dọc/ngang), tab **Bản vẽ kích thước (cm)** riêng.
- **Phải (sticky):** Tên sản phẩm, sao đánh giá, giá VNĐ, chọn **Màu sắc** & **Chất liệu**, số lượng, nút **`Thêm vào giỏ`** (`#B5562F`) + **`Mua ngay`** + `♡`.
- **Accordion thông tin tin cậy:** Thời gian giao (3–5 ngày), Phí lắp đặt (miễn phí nội thành), Bảo hành (24 tháng), Đổi trả (14 ngày).
- **Bên dưới:** **Đánh giá kèm ảnh thật** (lọc theo số sao) + **Sản phẩm phối cùng** (4 thẻ ngang).

**Mobile:**
- Ảnh vuốt ngang (carousel có chấm trang).
- **Thanh cố định ở đáy màn hình (Sticky bottom bar):** Giá + nút **`Thêm vào giỏ`** (`min-h-[48px]`) luôn dễ bấm bằng ngón cái.

---

### 3.4. Giỏ hàng & Thanh toán (Tối đa 3 bước)
1. **Bước 1 — Giỏ hàng:** danh sách món, tăng/giảm số lượng, xóa, gợi ý mua thêm, nhập mã giảm giá, tạm tính.
2. **Bước 2 — Giao hàng (không cần đăng nhập):** Họ tên, SĐT, Tỉnh/Thành, Quận/Huyện, Địa chỉ chi tiết, ghi chú giờ giao.
3. **Bước 3 — Thanh toán:** chọn 1 trong 4 phương thức:
   - **COD** (thanh toán khi nhận hàng)
   - **Chuyển khoản QR** (VietQR tự điền số tiền & mã đơn)
   - **Ví điện tử** (MoMo / ZaloPay)
   - **Thẻ** (Visa / Mastercard / Nội địa)
- **Đảm bảo:** cột tóm tắt đơn hàng luôn hiển thị (desktop bên phải, mobile collapsible ở trên cùng).

---

### 3.5. Tài khoản (`Account`)
- **Đơn hàng của tôi:** danh sách kèm thanh tiến trình (`Chờ xác nhận → Đang giao → Đã giao`).
- **Danh sách yêu thích:** lưới sản phẩm đã lưu, bấm 1 chạm chuyển sang giỏ hàng.

---

## 4. Trạng thái hệ thống (System States) & Hiệu năng
- **Đang tải (Loading):** Skeleton shimmer giữ nguyên khung thẻ/ảnh (tránh nhảy bố cục CLS).
- **Trống (Empty):** Hình minh họa tối giản + câu hướng dẫn + nút hành động (vd: *"Giỏ hàng đang trống → Khám phá sản phẩm bán chạy"*).
- **Lỗi (Error):** Thông báo tiếng Việt rõ nguyên nhân + nút **`Thử lại`**.
- **Hết hàng (Out of Stock):** Làm mờ nhẹ ảnh, badge `Hết hàng`, đổi nút thành **`Báo tôi khi có hàng`** (nhập email/SĐT).
- **Hiệu năng:** Nén ảnh `WebP/AVIF`, `loading="lazy"`, đặt sẵn `aspect-ratio` cho khung ảnh.

---

## 5. Lý do cho các quyết định UX chính
1. **Tông `#FAF7F2` + `#2E2620` + `#B5562F`:** gợi cảm giác gỗ, vải thô và không gian sống ấm áp đúng ngành nội thất, đồng thời đạt **WCAG AA/AAA** nên đọc lâu không mỏi mắt.
2. **Font `Be Vietnam Pro`:** thiết kế chuyên cho dấu tiếng Việt, nét hiện đại, dễ đọc cả trên mobile `375px`.
3. **Bản vẽ kích thước + ảnh trong phòng trên PDP:** giải quyết nỗi lo lớn nhất của khách mua nội thất online (*"có vừa nhà mình không, đặt vào có hợp màu không?"*).
4. **Thanh "Thêm vào giỏ" cố định đáy mobile & checkout không cần tài khoản:** giảm tối đa ma sát, tăng tỷ lệ hoàn tất đơn trên điện thoại.
5. **Đa phương thức thanh toán Việt Nam (COD, VietQR, ví, thẻ):** tăng niềm tin cho nhóm khách 25–45 tuổi khi mua món giá trị cao.
