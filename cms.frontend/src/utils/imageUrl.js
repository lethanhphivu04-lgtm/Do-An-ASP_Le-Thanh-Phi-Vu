// Ghép đường dẫn ảnh tương đối ("/uploads/...") với domain Backend từ .env
const IMAGE_BASE_URL = process.env.REACT_APP_IMAGE_BASE_URL || '';

// Ảnh dự phòng dạng data-URI (không phụ thuộc mạng, không gây 404)
export const FALLBACK_IMG =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#e9ecef"/><text x="50%" y="50%" font-family="Segoe UI,Arial" font-size="22" fill="#adb5bd" text-anchor="middle" dominant-baseline="middle">AutoCare</text></svg>`
    );

export function imageUrl(path) {
    if (!path) return FALLBACK_IMG;
    if (path.startsWith('http')) return path;
    return `${IMAGE_BASE_URL}${path}`;
}

// Gắn vào onError của <img> để thay ảnh hỏng bằng ảnh dự phòng (tránh broken image)
export function onImgError(e) {
    if (e.target.src !== FALLBACK_IMG) {
        e.target.onerror = null;
        e.target.src = FALLBACK_IMG;
    }
}

// Định dạng tiền tệ VND
export function formatPrice(value) {
    return (value ?? 0).toLocaleString('vi-VN') + ' ₫';
}
