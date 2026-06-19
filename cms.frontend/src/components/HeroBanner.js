import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// Banner slide tự cuộn (không phụ thuộc JS của Bootstrap)
const slides = [
    { title: 'Dầu nhớt chính hãng', desc: 'Castrol, Motul — bảo vệ động cơ tối ưu', bg: 'linear-gradient(135deg,#0d6efd,#0a58ca)', icon: 'fa-oil-can' },
    { title: 'Lốp xe an toàn', desc: 'Michelin, IRC — bám đường, bền bỉ', bg: 'linear-gradient(135deg,#198754,#146c43)', icon: 'fa-circle-dot' },
    { title: 'Phụ tùng & bảo dưỡng', desc: 'Bugi, lọc gió, ắc quy — giá tốt cho xe dịch vụ', bg: 'linear-gradient(135deg,#fd7e14,#d96704)', icon: 'fa-gears' },
];

function HeroBanner() {
    const [active, setActive] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setActive((a) => (a + 1) % slides.length), 4000);
        return () => clearInterval(timer);
    }, []);

    const s = slides[active];
    return (
        <div className="hero-banner text-white d-flex align-items-center"
            style={{ background: s.bg, minHeight: 320, borderRadius: 16, transition: 'background .6s', position: 'relative', overflow: 'hidden' }}>
            <div className="container py-5">
                <i className={`fas ${s.icon} fa-3x mb-3 opacity-75`}></i>
                <h1 className="fw-bold display-5">{s.title}</h1>
                <p className="lead">{s.desc}</p>
                <Link to="/shop" className="btn btn-light btn-lg fw-semibold mt-2">Mua sắm ngay <i className="fas fa-arrow-right ms-1"></i></Link>
            </div>
            {/* Chấm điều hướng slide */}
            <div className="position-absolute bottom-0 start-50 translate-middle-x mb-3 d-flex gap-2">
                {slides.map((_, i) => (
                    <button key={i} onClick={() => setActive(i)} aria-label={`slide ${i + 1}`}
                        style={{ width: 12, height: 12, borderRadius: '50%', border: 'none', cursor: 'pointer',
                            background: i === active ? '#fff' : 'rgba(255,255,255,.5)' }} />
                ))}
            </div>
        </div>
    );
}

export default HeroBanner;
