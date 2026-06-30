import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LegalDialog } from './LegalConsent';

function Footer() {
    const [legal, setLegal] = useState(null); // 'terms' | 'privacy' | null
    return (
        <footer style={{ background: '#0A1422', color: '#E2E8F0' }} className="mt-5 pt-5 pb-3">
            <div className="container">
                <div className="row g-4">
                    {/* Brand */}
                    <div className="col-md-4">
                        <div className="mb-3 d-flex align-items-center gap-2">
                            <i className="fas fa-car-side" style={{ color: 'var(--ac-accent)', fontSize: '1.1rem' }} aria-hidden="true"></i>
                            <span style={{
                                fontFamily: 'var(--ac-font-brand)', fontWeight: 800,
                                fontSize: '1.4rem', textTransform: 'uppercase',
                                letterSpacing: '.01em', color: '#fff',
                            }}>
                                Auto<span style={{ color: 'var(--ac-accent)' }}>Care</span>
                            </span>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,.55)', fontSize: '.88rem', lineHeight: 1.65, maxWidth: 300 }}>
                            Hệ thống phân phối phụ tùng &amp; chăm sóc xe — dầu nhớt, lốp xe, phụ tùng chính hãng.
                        </p>
                    </div>

                    {/* Liên hệ */}
                    <div className="col-md-4">
                        <h6 className="fw-bold mb-3" style={{ color: '#fff', fontFamily: 'var(--ac-font-body)', textTransform: 'none', letterSpacing: 'normal', fontSize: '14px' }}>Liên hệ</h6>
                        <ul className="list-unstyled mb-0" style={{ color: 'rgba(255,255,255,.55)', fontSize: '.88rem' }}>
                            <li className="mb-2">
                                <i className="fas fa-map-marker-alt me-2" style={{ color: 'var(--ac-accent)', width: 16 }} aria-hidden="true"></i>
                                123 Lê Lợi, Quận 1, TP.HCM
                            </li>
                            <li className="mb-2">
                                <i className="fas fa-phone me-2" style={{ color: 'var(--ac-accent)', width: 16 }} aria-hidden="true"></i>
                                <a href="tel:19001234" style={{ color: '#94A3B8', textDecoration: 'none' }}
                                    onMouseOver={e => e.target.style.color = '#fff'}
                                    onMouseOut={e => e.target.style.color = '#94A3B8'}>1900 1234</a>
                            </li>
                            <li>
                                <i className="fas fa-envelope me-2" style={{ color: 'var(--ac-accent)', width: 16 }} aria-hidden="true"></i>
                                <a href="mailto:hotro@autocare.vn" style={{ color: '#94A3B8', textDecoration: 'none' }}
                                    onMouseOver={e => e.target.style.color = '#fff'}
                                    onMouseOut={e => e.target.style.color = '#94A3B8'}>hotro@autocare.vn</a>
                            </li>
                        </ul>
                    </div>

                    {/* Hỗ trợ */}
                    <div className="col-md-4">
                        <h6 className="fw-bold mb-3" style={{ color: '#fff', fontFamily: 'var(--ac-font-body)', textTransform: 'none', letterSpacing: 'normal', fontSize: '14px' }}>Hỗ trợ</h6>
                        <ul className="list-unstyled mb-0" style={{ fontSize: '.88rem' }}>
                            {[
                                { to: '/blog', label: 'Cẩm nang bảo dưỡng xe' },
                                { to: '/shop', label: 'Chính sách đổi trả' },
                                { to: '/appointment', label: 'Đặt lịch bảo dưỡng' },
                            ].map(({ to, label }) => (
                                <li key={to} className="mb-2">
                                    <Link to={to} style={{ color: '#94A3B8', textDecoration: 'none' }}
                                        onMouseOver={e => e.target.style.color = 'var(--ac-accent)'}
                                        onMouseOut={e => e.target.style.color = '#94A3B8'}>
                                        {label}
                                    </Link>
                                </li>
                            ))}
                            {/* Trang pháp lý — mở bằng modal */}
                            {[
                                { type: 'terms', label: 'Điều khoản dịch vụ' },
                                { type: 'privacy', label: 'Chính sách bảo mật' },
                            ].map(({ type, label }) => (
                                <li key={type} className="mb-2">
                                    <button type="button" onClick={() => setLegal(type)}
                                        style={{ background: 'none', border: 'none', padding: 0, color: '#94A3B8', textDecoration: 'none', cursor: 'pointer' }}
                                        onMouseOver={e => e.target.style.color = 'var(--ac-accent)'}
                                        onMouseOut={e => e.target.style.color = '#94A3B8'}>
                                        {label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <hr style={{ borderColor: 'rgba(255,255,255,.08)', margin: '2rem 0 1rem' }} />
                <p className="text-center m-0" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.78rem' }}>
                    © 2026 ThanhVUcms.AutoCare — Đồ án môn học ASP.NET.
                </p>
            </div>

            {legal && <LegalDialog type={legal} onClose={() => setLegal(null)} />}
        </footer>
    );
}

export default Footer;
