import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import HeroBanner from '../../components/HeroBanner';
import QuickSearch from '../../components/QuickSearch';
import CategoryMenu from '../../components/CategoryMenu';
import ProductCard from '../../components/ProductCard';
import productService from '../../services/productService';

/* ── Trust stats bar ─────────────────────────────────────── */
const TRUST_ITEMS = [
    { icon: 'fa-box-open',      stat: '5.000+',    label: 'Sản phẩm chính hãng' },
    { icon: 'fa-users',         stat: '12.000+',   label: 'Khách hàng tin dùng'  },
    { icon: 'fa-truck-fast',    stat: 'TOÀN QUỐC', label: 'Giao hàng nhanh'      },
    { icon: 'fa-shield-halved', stat: '12 THÁNG',  label: 'Bảo hành chính hãng'  },
];

function TrustBar() {
    return (
        <div className="ac-trust-bar mt-3" style={{ marginTop: '-32px', position: 'relative', zIndex: 3 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0 }}>
                {TRUST_ITEMS.map((item, i) => (
                    <div key={i} className="ac-trust-item" style={{
                        borderRight: i < TRUST_ITEMS.length - 1 ? '1px solid var(--ac-border)' : 'none',
                        padding: '20px 22px',
                    }}>
                        <div className="ac-trust-icon">
                            <i className={`fas ${item.icon}`} aria-hidden="true"></i>
                        </div>
                        <div>
                            <div className="ac-trust-stat">{item.stat}</div>
                            <div className="ac-trust-label">{item.label}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ── Product section ─────────────────────────────────────── */
function ProductSection({ title, icon, loader, viewAllLink }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(() => {
        loader()
            .then(setProducts)
            .catch((e) => console.error(`Lỗi tải ${title}:`, e))
            .finally(() => setLoading(false));
    }, [loader, title]);

    useEffect(() => { load(); }, [load]);

    return (
        <section className="my-5">
            <div className="section-header">
                <h2 className="section-title">
                    <i className={`fas ${icon} me-2`} style={{ color: 'var(--ac-accent)', fontSize: '1.4rem' }} aria-hidden="true"></i>
                    {title}
                </h2>
                {viewAllLink && (
                    <Link to={viewAllLink}
                        className="btn btn-sm btn-outline-primary d-none d-md-inline-flex align-items-center gap-1">
                        Xem tất cả <i className="fas fa-arrow-right" aria-hidden="true"></i>
                    </Link>
                )}
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Đang tải...</span>
                    </div>
                </div>
            ) : (
                <>
                    <div className="row g-3">
                        {products.map((p) => (
                            <div className="col-6 col-md-4 col-lg-3" key={p.id}>
                                <ProductCard product={p} />
                            </div>
                        ))}
                    </div>
                    {viewAllLink && (
                        <div className="text-center mt-4 d-md-none">
                            <Link to={viewAllLink} className="btn btn-outline-primary btn-sm">
                                Xem tất cả <i className="fas fa-arrow-right ms-1" aria-hidden="true"></i>
                            </Link>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}

/* ── Home ────────────────────────────────────────────────── */
function Home() {
    return (
        <div className="container py-4">
            <HeroBanner />
            <QuickSearch />
            <TrustBar />

            {/* Service CTA banner */}
            <section
                className="ac-service-banner my-5 p-4 p-md-5"
                aria-label="Đặt lịch bảo dưỡng">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                    <div>
                        <div className="badge mb-2" style={{
                            background: 'rgba(255,107,0,.2)', color: 'var(--ac-accent)',
                            fontFamily: 'var(--ac-font-brand)', letterSpacing: '.06em',
                            fontSize: '11px', textTransform: 'uppercase',
                        }}>
                            <i className="fas fa-wrench me-1" aria-hidden="true"></i> Dịch vụ garage
                        </div>
                        <h2 style={{
                            fontFamily: 'var(--ac-font-brand)', fontWeight: 800,
                            fontSize: '1.75rem', textTransform: 'uppercase',
                            color: '#fff', letterSpacing: '.01em', marginBottom: 6,
                        }}>
                            Đặt lịch bảo dưỡng tại AutoCare
                        </h2>
                        <p className="mb-0" style={{ color: 'rgba(255,255,255,.75)', fontSize: '14.5px' }}>
                            Thay nhớt, thay lốp, kiểm tra tổng quát — đặt lịch 30 giây, không cần chờ.
                        </p>
                    </div>
                    <Link to="/appointment" className="btn btn-accent btn-lg flex-shrink-0">
                        <i className="fas fa-calendar-check me-2" aria-hidden="true"></i>
                        Đặt lịch ngay
                    </Link>
                </div>
            </section>

            <CategoryMenu />

            <ProductSection
                title="Sản phẩm mới"
                icon="fa-sparkles"
                loader={productService.getNew}
                viewAllLink="/shop"
            />
            <ProductSection
                title="Bán chạy nhất"
                icon="fa-fire"
                loader={productService.getHot}
                viewAllLink="/shop"
            />
        </div>
    );
}

export default Home;
