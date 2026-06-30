import React, { useState, useEffect, useCallback } from 'react';
import { LEGAL_DOCS } from '../data/legal';

/**
 * Modal hiển thị nội dung pháp lý (Điều khoản / Chính sách).
 * Dùng có kiểm soát: <LegalDialog type="terms" onClose={...} />
 */
export function LegalDialog({ type, onClose }) {
    const doc = LEGAL_DOCS[type] || LEGAL_DOCS.terms;

    // Đóng bằng phím Esc + khóa cuộn nền khi mở
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
    }, [onClose]);

    return (
        <div
            role="dialog" aria-modal="true" aria-label={doc.title}
            onClick={onClose}
            style={{
                position: 'fixed', inset: 0, zIndex: 1080, padding: '1rem',
                background: 'rgba(15,23,42,.55)', backdropFilter: 'blur(2px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: '#fff', borderRadius: 14, width: '100%', maxWidth: 640,
                    maxHeight: '85vh', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 24px 60px rgba(0,0,0,.3)', overflow: 'hidden',
                }}
            >
                {/* Header */}
                <div className="d-flex align-items-center justify-content-between px-4 py-3"
                    style={{ borderBottom: '1px solid var(--ac-border)' }}>
                    <div>
                        <h5 className="fw-bold mb-0" style={{ color: 'var(--ac-ink)' }}>{doc.title}</h5>
                        <small className="text-muted">{doc.updated}</small>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Đóng"
                        className="btn btn-sm" style={{ fontSize: '1.4rem', lineHeight: 1, color: 'var(--ac-muted)' }}>
                        &times;
                    </button>
                </div>

                {/* Nội dung cuộn được */}
                <div className="px-4 py-3" style={{ overflowY: 'auto' }}>
                    {doc.sections.map((s, i) => (
                        <section key={i} className="mb-3">
                            <h6 className="fw-bold" style={{ color: 'var(--ac-ink)' }}>{s.heading}</h6>
                            {s.paragraphs.map((p, j) => (
                                <p key={j} className="mb-2" style={{ color: 'var(--ac-text-2)', fontSize: '.9rem', lineHeight: 1.7 }}>{p}</p>
                            ))}
                        </section>
                    ))}
                </div>

                {/* Footer */}
                <div className="px-4 py-3 text-end" style={{ borderTop: '1px solid var(--ac-border)' }}>
                    <button type="button" className="btn btn-primary" onClick={onClose}>Đã hiểu</button>
                </div>
            </div>
        </div>
    );
}

// Nút dạng link (không phá layout chữ) để mở modal pháp lý
function InlineLink({ children, onClick }) {
    return (
        <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
            style={{
                background: 'none', border: 'none', padding: 0, font: 'inherit',
                color: 'var(--ac-primary)', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer',
            }}
        >
            {children}
        </button>
    );
}

/**
 * Cụm chữ: "Điều khoản dịch vụ và Chính sách bảo mật của AutoCare." với 2 link mở modal.
 * Dùng trong nhãn checkbox (Đăng ký) và dòng thụ động (Đăng nhập).
 */
export function LegalLinks() {
    const [open, setOpen] = useState(null); // 'terms' | 'privacy' | null
    const close = useCallback(() => setOpen(null), []);
    return (
        <>
            <InlineLink onClick={() => setOpen('terms')}>Điều khoản dịch vụ</InlineLink>
            {' '}và{' '}
            <InlineLink onClick={() => setOpen('privacy')}>Chính sách bảo mật</InlineLink>
            {' '}của AutoCare.
            {open && <LegalDialog type={open} onClose={close} />}
        </>
    );
}

export default LegalLinks;
