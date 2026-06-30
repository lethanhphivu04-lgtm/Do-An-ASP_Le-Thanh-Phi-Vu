import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import productService from '../services/productService';
import { imageUrl, onImgError } from '../utils/imageUrl';

const FALLBACK_SLIDES = [
    {
        title: 'Tăng tốc cho chiếc xe của bạn',
        titleAccent: 'của bạn',
        desc: 'Dầu nhớt, lốp, ắc quy & phụ tùng động cơ chính hãng Castrol, Motul, Michelin, NGK — bảo hành 12 tháng.',
        badge: null, link: '/shop', image: null,
    },
];

function HeroBanner() {
    const [slides, setSlides] = useState(FALLBACK_SLIDES);
    const [active, setActive] = useState(0);
    const [manualPaused, setManualPaused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                let products = await productService.getHot();
                if (!products || products.length === 0) products = await productService.getNew();
                if (mounted && products && products.length > 0) {
                    setSlides(products.slice(0, 4).map((p) => ({
                        title: p.name,
                        titleAccent: null,
                        desc: p.description || p.categoryProductName || 'Phụ tùng chính hãng tại AutoCare',
                        badge: p.isHot ? 'BÁN CHẠY' : 'SẢN PHẨM MỚI',
                        link: `/product/${p.id}`,
                        image: p.imageUrl,
                    })));
                    setActive(0);
                }
            } catch { /* giữ fallback */ }
        })();
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (manualPaused || hovered || reducedMotion || slides.length <= 1) {
            clearInterval(timerRef.current);
            return;
        }
        timerRef.current = setInterval(() => setActive((a) => (a + 1) % slides.length), 5000);
        return () => clearInterval(timerRef.current);
    }, [manualPaused, hovered, slides.length]);

    const s = slides[active] || slides[0];

    // Tách title thành phần chính + accent (chỉ dùng khi có titleAccent)
    const renderTitle = () => {
        if (!s.titleAccent) {
            return <span style={{ color: '#fff' }}>{s.title}</span>;
        }
        const idx = s.title.toLowerCase().lastIndexOf(s.titleAccent.toLowerCase());
        if (idx === -1) return <span style={{ color: '#fff' }}>{s.title}</span>;
        return (
            <>
                <span style={{ color: '#fff' }}>{s.title.slice(0, idx)}</span>
                <span style={{ color: 'var(--ac-accent)' }}>{s.title.slice(idx)}</span>
            </>
        );
    };

    return (
        <section
            style={{
                position: 'relative',
                background: '#0E1A2B',
                overflow: 'hidden',
                borderRadius: 16,
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            {/* Grid-line overlay */}
            <div aria-hidden="true" style={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                background: 'repeating-linear-gradient(118deg, transparent 0 40px, rgba(255,255,255,.025) 40px 41px)',
            }} />

            {/* Radial glow accent */}
            <div aria-hidden="true" style={{
                position: 'absolute', top: -80, right: -30,
                width: 440, height: 440, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,107,0,.22), transparent 68%)',
                pointerEvents: 'none',
            }} />

            {/* Bottom accent stripe */}
            <div aria-hidden="true" style={{
                position: 'absolute', left: 0, bottom: 0, width: '100%', height: 7,
                background: 'linear-gradient(90deg,#FF6B00 0,#FF6B00 52%,#1C3A66 52%,#1C3A66 57%,#13294B 57%)',
            }} />

            <div className="container py-5" style={{ position: 'relative', zIndex: 1 }}>
                <div className="row align-items-center g-4">

                    {/* Nội dung bên trái */}
                    <div className="col-md-7">
                        {/* Badge */}
                        {s.badge ? (
                            <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: 7,
                                background: 'rgba(255,107,0,.14)', border: '1px solid rgba(255,107,0,.3)',
                                color: '#FF8A33', fontSize: '11.5px', fontWeight: 700,
                                letterSpacing: '.08em', textTransform: 'uppercase',
                                padding: '6px 13px', borderRadius: 999, marginBottom: 18,
                            }}>
                                <i className="fas fa-bolt" aria-hidden="true"></i>
                                {s.badge}
                            </div>
                        ) : (
                            <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: 7,
                                background: 'rgba(255,107,0,.14)', border: '1px solid rgba(255,107,0,.3)',
                                color: '#FF8A33', fontSize: '11.5px', fontWeight: 700,
                                letterSpacing: '.08em', textTransform: 'uppercase',
                                padding: '6px 13px', borderRadius: 999, marginBottom: 18,
                            }}>
                                <i className="fas fa-bolt" aria-hidden="true"></i>
                                Chính hãng · Giao nhanh toàn quốc
                            </div>
                        )}

                        {/* Heading */}
                        <h1 style={{
                            fontFamily: 'var(--ac-font-brand)',
                            fontWeight: 800,
                            fontSize: 'clamp(2.2rem, 5vw, 3.6rem)',
                            lineHeight: .96,
                            textTransform: 'uppercase',
                            letterSpacing: '.01em',
                            margin: '0 0 18px',
                            color: '#fff',
                        }}>
                            {renderTitle()}
                        </h1>

                        {/* Mô tả */}
                        <p style={{
                            color: 'rgba(255,255,255,.68)',
                            fontSize: '15px',
                            lineHeight: 1.6,
                            maxWidth: 430,
                            margin: '0 0 28px',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}>
                            {s.desc}
                        </p>

                        {/* CTA buttons */}
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                            <Link to={s.link || '/shop'} className="btn btn-accent btn-lg"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 10, boxShadow: '0 12px 26px -8px rgba(255,107,0,.65)' }}>
                                {s.badge ? 'Xem chi tiết' : 'Mua sắm ngay'}
                                <i className="fas fa-arrow-right" aria-hidden="true"></i>
                            </Link>
                            <Link to="/lookup" style={{
                                color: '#fff', fontWeight: 600, fontSize: '14.5px',
                                padding: '12px 20px',
                                border: '1.5px solid rgba(255,255,255,.25)',
                                borderRadius: 11,
                                textDecoration: 'none',
                                display: 'inline-flex', alignItems: 'center', gap: 8,
                            }}>
                                <i className="fas fa-magnifying-glass" aria-hidden="true"></i>
                                Tra cứu xe
                            </Link>
                        </div>
                    </div>

                    {/* Ảnh sản phẩm bên phải — ẩn trên mobile */}
                    <div className="col-md-5 d-none d-md-flex justify-content-center align-items-center">
                        <div style={{ position: 'relative', width: '100%' }}>
                            {/* Glow trang trí phía sau ảnh */}
                            <div aria-hidden="true" style={{
                                position: 'absolute', inset: '-8% -6%',
                                background: 'linear-gradient(135deg, rgba(255,107,0,.25), transparent 65%)',
                                borderRadius: 26, transform: 'rotate(-3deg)',
                                pointerEvents: 'none',
                            }} />
                            {s.image ? (
                                <img
                                    src={imageUrl(s.image)}
                                    alt={s.title}
                                    onError={onImgError}
                                    style={{
                                        position: 'relative',
                                        width: '100%', maxHeight: 280,
                                        objectFit: 'contain',
                                        borderRadius: 20,
                                        transform: 'rotate(-2deg)',
                                        boxShadow: '0 34px 64px -22px rgba(0,0,0,.65)',
                                        filter: 'drop-shadow(0 14px 32px rgba(0,0,0,.4))',
                                    }}
                                />
                            ) : (
                                <div style={{
                                    position: 'relative',
                                    height: 240,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 110, opacity: .7,
                                }}>
                                    <i className="fas fa-car-side" style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Dots + pause — chỉ khi có nhiều slide */}
            {slides.length > 1 && (
                <div style={{
                    position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)',
                    display: 'flex', alignItems: 'center', gap: 8, zIndex: 2,
                }}>
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setActive(i)}
                            aria-label={`Slide ${i + 1}`}
                            aria-current={i === active ? 'true' : undefined}
                            style={{
                                width: 8, height: 8, borderRadius: '50%', border: 'none',
                                background: i === active ? '#fff' : 'rgba(255,255,255,.4)',
                                cursor: 'pointer', padding: 10, boxSizing: 'content-box',
                                transition: 'background .2s',
                            }}
                        />
                    ))}
                    <button
                        onClick={() => setManualPaused((p) => !p)}
                        aria-label={manualPaused ? 'Phát' : 'Dừng'}
                        style={{
                            background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.3)',
                            borderRadius: 6, color: '#fff', fontSize: '.68rem',
                            padding: '2px 8px', cursor: 'pointer', lineHeight: 1.6,
                        }}
                    >
                        {manualPaused ? '▶' : '⏸'}
                    </button>
                </div>
            )}
        </section>
    );
}

export default HeroBanner;
