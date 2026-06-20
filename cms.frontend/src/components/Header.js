import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function Header() {
    const { totalCount } = useCart();
    const { customer, isLoggedIn, logout } = useAuth();
    const [keyword, setKeyword] = useState('');
    const navigate = useNavigate();

    // Tìm kiếm: điều hướng sang trang Cửa hàng kèm từ khóa
    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/shop?keyword=${encodeURIComponent(keyword.trim())}`);
    };

    return (
        <header className="shadow-sm sticky-top bg-white">
            <nav className="navbar navbar-expand-lg navbar-light container py-2">
                <Link className="navbar-brand fw-bold text-primary" to="/">
                    <i className="fas fa-car-side me-1"></i> AutoCare
                </Link>

                <div className="d-flex flex-grow-1 mx-lg-4 my-2 my-lg-0 order-3 order-lg-2">
                    <form className="d-flex w-100" onSubmit={handleSearch} role="search">
                        <input className="form-control" type="search" placeholder="Tìm phụ tùng, dầu nhớt, lốp xe..."
                            value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                        <button className="btn btn-primary ms-1" type="submit"><i className="fas fa-search"></i></button>
                    </form>
                </div>

                <div className="d-flex align-items-center order-2 order-lg-3 gap-3">
                    <Link to="/" className="text-dark text-decoration-none d-none d-md-inline">Trang chủ</Link>
                    <Link to="/shop" className="text-dark text-decoration-none d-none d-md-inline">Cửa hàng</Link>
                    <Link to="/lookup" className="text-dark text-decoration-none d-none d-md-inline">Tra cứu xe</Link>
                    <Link to="/appointment" className="text-dark text-decoration-none d-none d-md-inline">Đặt lịch</Link>
                    <Link to="/blog" className="text-dark text-decoration-none d-none d-md-inline">Tin tức</Link>

                    <Link to="/cart" className="position-relative text-dark">
                        <i className="fas fa-shopping-cart fa-lg"></i>
                        {totalCount > 0 && (
                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                {totalCount}
                            </span>
                        )}
                    </Link>

                    {isLoggedIn ? (
                        <div className="dropdown">
                            <button className="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                                <i className="fas fa-user"></i> {customer.fullName?.split(' ').slice(-1)[0]}
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end">
                                <li><button className="dropdown-item" onClick={logout}>Đăng xuất</button></li>
                            </ul>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-sm btn-outline-primary">Đăng nhập</Link>
                    )}
                </div>
            </nav>
        </header>
    );
}

export default Header;
