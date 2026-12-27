/**
 * Đọc và chuẩn hóa URL gốc của Backend API.
 * Bỏ toàn bộ dấu "/" cuối để tránh tạo URL kiểu "//health".
 */
export function getApiBaseUrl(raw?: string): string {
  const value = (raw ?? import.meta.env.VITE_API_BASE_URL ?? '').trim()

  if (!value) {
    throw new Error(
      'Thiếu biến môi trường VITE_API_BASE_URL. Hãy copy .env.example thành .env.local.',
    )
  }

  return value.replace(/\/+$/, '')
}
