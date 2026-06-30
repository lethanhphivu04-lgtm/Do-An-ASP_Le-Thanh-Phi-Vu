import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import orderService from '../../services/orderService';
import { formatPrice } from '../../utils/imageUrl';

/* ── Nhãn trạng thái đơn hàng ──────────────────────────────── */
const STATUS_MAP = {
    0: { label: 'Chờ duyệt',   color: '#F59E0B', bg: '#FEF3C7', icon: 'fa-clock' },
    1: { label: 'Đang giao',   color: '#3B82F6', bg: '#DBEAFE', icon: 'fa-truck' },
    2: { label: 'Hoàn tất',    color: '#10B981', bg: '#D1FAE5', icon: 'fa-circle-check' },
};

const PAYMENT_MAP = {
    0: { label: 'Thanh toán khi nhận', icon: 'fa-money-bill-wave' },
    1: { label: 'Chuyển khoản',        icon: 'fa-building-columns' },
};

function StatusBadge({ status }) {
    const s = STATUS_MAP[status] ?? STATUS_MAP[0];
    return (
        <span className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
            style={{ background: s.bg, color: s.color, fontSize: '.78rem', fontWeight: 600 }}>
            <i className={`fas ${s.icon}`} aria-hidden="true"></i>
            {s.label}
        </span>
    );
}

/* ── Dòng đơn hàng ──────────────────────────────────────────── */
function OrderRow({ order }) {
    const [open, setOpen] = useState(false);
    const pm = PAYMENT_MAP[order.paymentMethod] ?? PAYMENT_MAP[0];

    return (
        <div className="card border-0 shadow-sm rounded-3 mb-3">
            {/* Header */}
            <div className="card-body py-3 px-4">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <div className="d-flex align-items-center gap-3">
                        <div>
                            <span className="fw-bold" style={{ color: 'var(--ac-ink)' }}>
                                Đơn #{order.id}
                            </span>
                            <span className="ms-2 small" style={{ color: 'var(--ac-text-2)' }}>
                                {new Date(order.orderDate).toLocaleDateString('vi-VN', {
                                    day: '2-digit', month: '2-digit', year: 'numeric',
                                    hour: '2-digit', minute: '2-digit',
                                })}
                            </span>
                        </div>
                        <StatusBadge status={order.status} />
                    </div>

                    <div className="d-flex align-items-center gap-3">
                        <div className="text-end">
                            <div className="fw-bold" style={{ color: 'var(--ac-accent)', fontSize: '1rem' }}>
                                {formatPrice(order.total)}
                            </div>
                            <div className="small" style={{ color: 'var(--ac-text-2)' }}>
                                <i className={`fas ${pm.icon} me-1`} aria-hidden="true"></i>
                                {pm.label}
                            </div>
                        </div>
                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setOpen((v) => !v)}
                            aria-expanded={open}
                            style={{ borderRadius: 8, minWidth: 90 }}
                        >
                            {open ? 'Ẩn chi tiết' : 'Chi tiết'}
                            <i className={`fas fa-chevron-${open ? 'up' : 'down'} ms-1`} aria-hidden="true"></i>
                        </button>
                    </div>
                </div>
            </div>

            {/* Chi tiết sản phẩm */}
            {open && (
                <div className="border-top px-4 py-3" style={{ background: 'var(--ac-surface)' }}>
                    {order.items.map((item) => (
                        <div key={item.productId}
                            className="d-flex justify-content-between align-items-center py-2 border-bottom small gap-2">
                            <div style={{ color: 'var(--ac-ink)', flex: 1 }}>
                                <Link to={`/product/${item.productId}`}
                                    style={{ color: 'var(--ac-ink)', textDecoration: 'none', fontWeight: 500 }}>
                                    {item.productName}
                                </Link>
                                <span className="ms-2" style={{ color: 'var(--ac-text-2)' }}>× {item.quantity}</span>
                            </div>
                            <span className="fw-semibold text-nowrap" style={{ color: 'var(--ac-ink)' }}>
                                {formatPrice(item.unitPrice * item.quantity)}
                            </span>
                        </div>
                    ))}
                    <div className="d-flex justify-content-between pt-3 fw-bold">
                        <span style={{ color: 'var(--ac-text-2)' }}>Tổng cộng</span>
                        <span style={{ color: 'var(--ac-accent)' }}>{formatPrice(order.total)}</span>
                    </div>
                    {order.notes && (
                        <div className="mt-2 small" style={{ color: 'var(--ac-text-2)' }}>
                            <i className="fas fa-note-sticky me-1"></i>
                            {order.notes}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ── Trang chính ─────────────────────────────────────────────── */
function Orders() {
    const { customer, isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isLoggedIn) { navigate('/login'); return; }
        orderService.getMyOrders(customer.id)
            .then(setOrders)
            .catch(() => setError('Không thể tải lịch sử đơn hàng. Vui lòng thử lại.'))
            .finally(() => setLoading(false));
    }, [isLoggedIn, customer, navigate]);

    return (
        <div className="container py-4" style={{ maxWidth: 780 }}>
            {/* Tiêu đề */}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <h3 className="fw-bold mb-0" style={{ color: 'var(--ac-ink)' }}>
                    <i className="fas fa-box-open me-2" style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                    Lịch sử đơn hàng
                </h3>
                <Link to="/shop" className="btn btn-sm btn-outline-primary">
                    <i className="fas fa-arrow-left me-1"></i>Mua thêm
                </Link>
            </div>

            {loading && (
                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: 'var(--ac-accent)' }} role="status">
                        <span className="visually-hidden">Đang tải...</span>
                    </div>
                </div>
            )}

            {error && (
                <div className="alert alert-danger d-flex gap-2">
                    <i className="fas fa-circle-exclamation mt-1"></i><span>{error}</span>
                </div>
            )}

            {!loading && !error && orders.length === 0 && (
                <div className="text-center py-5">
                    <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4"
                        style={{ width: 80, height: 80, background: 'var(--ac-surface-2)' }}>
                        <i className="fas fa-box-open fa-2x" style={{ color: 'var(--ac-muted)' }}></i>
                    </div>
                    <h5 style={{ color: 'var(--ac-ink)' }}>Chưa có đơn hàng nào</h5>
                    <p style={{ color: 'var(--ac-text-2)' }}>Hãy khám phá sản phẩm và đặt hàng đầu tiên!</p>
                    <Link to="/shop" className="btn btn-primary mt-2">Khám phá ngay</Link>
                </div>
            )}

            {!loading && orders.map((order) => (
                <OrderRow key={order.id} order={order} />
            ))}
        </div>
    );
}

export default Orders;
