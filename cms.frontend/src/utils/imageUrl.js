// Ghép đường dẫn ảnh tương đối ("/uploads/...") với domain Backend từ .env
const IMAGE_BASE_URL = process.env.REACT_APP_IMAGE_BASE_URL || '';

export function imageUrl(path) {
    if (!path) return 'https://placehold.co/400x300?text=AutoCare';
    if (path.startsWith('http')) return path;
    return `${IMAGE_BASE_URL}${path}`;
}

// Định dạng tiền tệ VND
export function formatPrice(value) {
    return (value ?? 0).toLocaleString('vi-VN') + ' ₫';
}
