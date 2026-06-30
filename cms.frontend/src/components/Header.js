import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function Header() {
    const { totalCount } = useCart();
    const { customer, isLoggedIn, logout } = useAuth();
    const [keyword, setKeyword] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/shop?keyword=${encodeURIComponent(keyword.trim())}`);
    };

    return (
        <header className="shadow-sm sticky-top bg-white">
            <nav className="navbar navbar-expand-lg navbar-light container py-2">
                {/* Brand — badge navy + "AUTO[CARE]" Saira Condensed */}
                <Link className="navbar-brand d-flex align-items-center gap-2" to="/"
                    style={{ textDecoration: 'none' }}>
                    <span style={{
                        width: 38, height: 38, borderRadius: 10,
                        background: 'var(--ac-primary)', display: 'grid', placeItems: 'center',
                        color: 'var(--ac-accent)', fontSize: 18, flexShrink: 0,
                    }}>
                        <i className="fas fa-car-side" aria-hidden="true"></i>
                    </span>
                    <span style={{
                        fontFamily: 'var(--ac-font-brand)', fontWeight: 800,
                        fontSize: '1.55rem', letterSpacing: '.01em', textTransform: 'uppercase',
                        color: 'var(--ac-primary)', lineHeight: 1,
                    }}>
                        Auto<span style={{ color: 'var(--ac-accent)' }}>Care</span>
                    </span>
                </Link>

                {/* Search */}
                <div className="d-flex flex-grow-1 mx-lg-4 my-2 my-lg-0 order-3 order-lg-2">
                    <form className="d-flex w-100" onSubmit={handleSearch} role="search"
                        aria-label="Tìm kiếm sản phẩm"
                        style={{ background: 'var(--ac-surface)', border: '1px solid var(--ac-border)', borderRadius: 11, padding: '0 4px 0 14px', overflow: 'hidden' }}>
                        <label htmlFor="header-search" className="visually-hidden">Tìm kiếm sản phẩm</label>
                        <i className="fas fa-magnifying-glass my-auto" style={{ color: 'var(--ac-muted)', fontSize: 13 }} aria-hidden="true"></i>
                        <input
                            id="header-search"
                            className="form-control border-0 bg-transparent shadow-none"
                            type="search"
                            placeholder="Tìm phụ tùng, dầu nhớt, lốp xe..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            style={{ fontSize: '13.5px' }}
                        />
                        <button style={{
                            background: 'var(--ac-accent)', border: 'none', color: '#fff',
                            width: 34, height: 34, borderRadius: 8, margin: 'auto 0',
                            flexShrink: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }} type="submit" aria-label="Tìm kiếm">
                            <i className="fas fa-arrow-right" aria-hidden="true"></i>
                        </button>
                    </form>
                </div>

                {/* Nav links — dùng ac-nav-link class (định nghĩa trong theme.css) */}
                <div className="d-flex align-items-center order-2 order-lg-3 gap-3">
                    <Link to="/" className="ac-nav-link d-none d-md-inline">Trang chủ</Link>
                    <Link to="/shop" className="ac-nav-link d-none d-md-inline">Cửa hàng</Link>
                    <Link to="/lookup" className="ac-nav-link d-none d-md-inline">Tra cứu xe</Link>
                    <Link to="/appointment" className="ac-nav-link d-none d-md-inline">Đặt lịch</Link>
                    <Link to="/blog" className="ac-nav-link d-none d-md-inline">Tin tức</Link>

                    {/* Cart — có aria-label */}
                    <Link to="/cart" className="position-relative ac-nav-link" aria-label={`Giỏ hàng${totalCount > 0 ? `, ${totalCount} sản phẩm` : ''}`}>
                        <i className="fas fa-shopping-cart fa-lg" aria-hidden="true"></i>
                        {totalCount > 0 && (
                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill"
                                style={{ background: 'var(--ac-accent)' }} aria-hidden="true">
                                {totalCount}
                            </span>
                        )}
                    </Link>

                    {isLoggedIn ? (
                        <div className="dropdown">
                            <button className="btn btn-sm btn-outline-primary dropdown-toggle" data-bs-toggle="dropdown"
                                aria-expanded="false">
                                <i className="fas fa-user me-1" aria-hidden="true"></i>
                                {customer.fullName?.split(' ').slice(-1)[0]}
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end">
                                <li>
                                    <Link to="/account" className="dropdown-item">
                                        <i className="fas fa-user-gear me-2" style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                                        Thông tin tài khoản
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/orders" className="dropdown-item">
                                        <i className="fas fa-box-open me-2" style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                                        Đơn hàng của tôi
                                    </Link>
                                </li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <button className="dropdown-item text-danger" onClick={logout}>
                                        <i className="fas fa-right-from-bracket me-2" aria-hidden="true"></i>
                                        Đăng xuất
                                    </button>
                                </li>
                            </ul>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-sm"
                            style={{ background: 'var(--ac-primary)', color: '#fff', fontWeight: 600, fontSize: 13, padding: '9px 17px', borderRadius: 9 }}>
                            Đăng nhập
                        </Link>
                    )}
                </div>
            </nav>
        </header>
    );
}

export default Header;
