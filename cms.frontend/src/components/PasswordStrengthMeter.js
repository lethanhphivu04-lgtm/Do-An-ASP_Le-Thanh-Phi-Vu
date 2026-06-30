import React from 'react';

// Đánh giá độ mạnh mật khẩu trả về thang điểm 0..4 kèm nhãn & màu sắc.
// Tiêu chí: độ dài, có chữ thường+hoa, có chữ số, có ký tự đặc biệt.
export function evaluatePassword(pwd = '') {
    if (!pwd) return { score: -1, label: '', color: 'transparent', percent: 0 };
    let s = 0;
    if (pwd.length >= 6) s++;
    if (pwd.length >= 10) s++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) s++;
    if (/\d/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    s = Math.min(s, 4); // gom về thang 0..4

    const levels = [
        { label: 'Rất yếu', color: '#ef4444' },
        { label: 'Yếu', color: '#f97316' },
        { label: 'Trung bình', color: '#eab308' },
        { label: 'Khá', color: '#84cc16' },
        { label: 'Mạnh', color: '#22c55e' },
    ];
    const lvl = levels[s];
    return { score: s, label: lvl.label, color: lvl.color, percent: ((s + 1) / 5) * 100 };
}

// Thanh trực quan hiển thị độ mạnh mật khẩu khi người dùng đang nhập
export default function PasswordStrengthMeter({ value }) {
    if (!value) return null;
    const { label, color, percent } = evaluatePassword(value);
    return (
        <div className="ac-strength mt-2" aria-live="polite">
            <div className="ac-strength-track">
                <div className="ac-strength-fill" style={{ width: `${percent}%`, background: color }} />
            </div>
            <span className="ac-strength-label" style={{ color }}>{label}</span>
        </div>
    );
}
