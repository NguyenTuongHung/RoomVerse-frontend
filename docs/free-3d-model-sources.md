# Nguồn mô hình 3D miễn phí cho dự án Nội thất (ưu tiên `.glb` / `.gltf`)

Tài liệu này tổng hợp các nguồn tải mô hình 3D miễn phí, an toàn bản quyền để nạp vào bảng `model_assets` và hiển thị bằng React Three Fiber.

## 1. Bảng so sánh nhanh

| Nguồn | Giấy phép | Dùng thương mại? | Cần ghi nguồn? | Định dạng | Đặc điểm & phù hợp với |
|---|---|---|---|---|---|
| **Poly Haven** (`polyhaven.com/models`) | **CC0** | Có | Không | `.gltf` / `.glb`, `.blend` | Chất lượng **PBR rất cao**, ảnh thật, có nhiều bàn/ghế/đèn/kệ. Hợp bản demo & production. |
| **Kenney.nl** (`kenney.nl/assets`) | **CC0** | Có | Không | `.glb` / `.gltf` | **Low-poly siêu nhẹ**, đồng bộ phong cách, có gói *Furniture Kit*. Hợp test nhanh/mobile. |
| **Quaternius** (`quaternius.com`) | **CC0** | Có | Không | `.glb` / `.gltf` / `.fbx` | Gói nội thất đồng bộ, nhẹ, dễ phối nhiều đồ trong cùng 1 phòng. |
| **Sketchfab** (`sketchfab.com`) | **CC0** / **CC-BY** *(cần lọc khi tìm)* | Có (nếu lọc CC0/CC-BY) | CC-BY: Có | `.glb` / `.gltf` | Kho mẫu nội thất phong phú nhất (sofa, ghế Bắc Âu, bàn ăn). **Bắt buộc** kiểm tra giấy phép từng model. |
| **Khronos glTF Sample Assets** (`github.com/KhronosGroup/glTF-Sample-Assets`) | CC0 / CC-BY (tùy file) | Tùy file | Tùy file | `.glb` / `.gltf` | Mẫu chuẩn để kiểm thử loader, ánh sáng PBR, vật liệu vải/gỗ/kim loại. |

## 2. Gợi ý lựa chọn theo mục tiêu
- **Cần chạy nhanh, nhẹ, không lo bản quyền:** dùng **Kenney Furniture Kit** hoặc **Quaternius**.
- **Cần nhìn giống sản phẩm nội thất thật:** dùng **Poly Haven** (ưu tiên hàng đầu vì CC0) và **Sketchfab** (lọc *Downloadable* + *CC0*).
- **Chưa chắc chắn về cấu hình máy/trình duyệt:** luôn ưu tiên bản `.glb` nén dưới `5 MB` / model.

## 3. Checklist trước khi đưa `.glb` vào `model_assets`
1. **Đơn vị & tỉ lệ:** 1 unit = 1 mét (nếu model lớn/nhỏ quá, chỉnh lại `default_scale` trong bảng `model_assets`).
2. **Tâm (origin) ở mặt sàn:** đáy chân ghế/bàn nên nằm tại `y = 0` để không bị lún xuống sàn hoặc bay lơ lửng.
3. **Nén dung lượng:** ưu tiên `.glb` (gộp sẵn geometry + texture), có thể nén bằng Draco hoặc `gltf-transform` nếu file nặng.
4. **Ghi nhận bản quyền:** lưu đầy đủ `license_type` (ví dụ `CC0`, `CC-BY-4.0`) và `source_url` vào bảng `model_assets`.

## 4. Ví dụ bản ghi `model_assets` (MySQL)

```sql
INSERT INTO model_assets (
    product_id, product_variant_id, format, file_url,
    default_scale, file_size_bytes, license_type, source_url, is_default
) VALUES (
    1, 1, 'GLB', '/models/chair-oak.glb',
    1.0000, 1245600, 'CC0', 'https://polyhaven.com/models', TRUE
);
```

Sau khi có file `.glb` đặt trong `frontend/public/models/`, có thể thay khối ghế procedural trong `DraggableChair.tsx` bằng `useGLTF('/models/chair-oak.glb')` của `@react-three/drei`.
