import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import orderService from '../../services/orderService';
import { formatPrice } from '../../utils/imageUrl';

function Checkout() {
    const { items, totalPrice, clearCart } = useCart();
    const { customer, isLoggedIn } = useAuth();

    const [form, setForm] = useState({
        fullName: customer?.fullName || '',
        phone: customer?.phone || '',
        address: customer?.address || '',
        notes: '',
    });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);

    // Chưa đăng nhập -> yêu cầu đăng nhập trước khi đặt hàng
    if (!isLoggedIn) return (
        <div className="container py-5 text-center">
            <i className="fas fa-user-lock fa-2x text-muted mb-3"></i>
            <h5>Vui lòng đăng nhập để đặt hàng</h5>
            <Link to="/login" className="btn btn-primary mt-3">Đăng nhập</Link>
        </div>
    );

    if (success) return (
        <div className="container py-5 text-center">
            <i className="fas fa-circle-check fa-3x text-success mb-3"></i>
            <h4 className="text-success fw-bold">Đặt hàng thành công!</h4>
            <p>Mã đơn hàng của bạn: <strong>#{success.orderId}</strong> — Tổng tiền: <strong>{formatPrice(success.total)}</strong></p>
            <Link to="/shop" className="btn btn-primary mt-2">Tiếp tục mua sắm</Link>
        </div>
    );

    if (items.length === 0) return (
        <div className="container py-5 text-center">
            <h5>Giỏ hàng trống</h5>
            <Link to="/shop" className="btn btn-primary mt-3">Mua sắm ngay</Link>
        </div>
    );

    const validate = () => {
        const e = {};
        if (!form.fullName.trim()) e.fullName = 'Vui lòng nhập họ tên';
        if (!form.phone.trim()) e.phone = 'Vui lòng nhập số điện thoại';
        if (!form.address.trim()) e.address = 'Vui lòng nhập địa chỉ giao hàng';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (ev) => {
        ev.preventDefault();
        setServerError(null);
        if (!validate()) return;
        setLoading(true);
        try {
            const payload = {
                customerId: customer.id,
                notes: `Người nhận: ${form.fullName} - ĐT: ${form.phone} - Địa chỉ: ${form.address}. ${form.notes}`.trim(),
                items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
            };
            const result = await orderService.create(payload);
            clearCart();
            setSuccess(result);
        } catch (err) {
            // Hiển thị lỗi từ server (vd: vượt tồn kho)
            setServerError(err.response?.data?.message || 'Đặt hàng thất bại, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-4">
            <h3 className="fw-bold mb-4">Thanh toán</h3>
            <div className="row">
                {/* Form thông tin giao hàng */}
                <div className="col-lg-7">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <h6 className="fw-bold mb-3">Thông tin giao hàng</h6>
                            {serverError && <div className="alert alert-danger py-2">{serverError}</div>}
                            <form onSubmit={handleSubmit} noValidate>
                                <div className="mb-3">
                                    <label className="form-label">Họ tên người nhận *</label>
                                    <input className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                                        value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                                    <div className="invalid-feedback">{errors.fullName}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Số điện thoại *</label>
                                    <input className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                        value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                                    <div className="invalid-feedback">{errors.phone}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Địa chỉ giao hàng *</label>
                                    <input className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                                        value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                                    <div className="invalid-feedback">{errors.address}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Ghi chú</label>
                                    <textarea className="form-control" rows="2"
                                        value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}></textarea>
                                </div>
                                <button className="btn btn-success w-100" disabled={loading}>
                                    {loading ? 'Đang xử lý...' : 'Đặt hàng'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Tóm tắt đơn */}
                <div className="col-lg-5 mt-3 mt-lg-0">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <h6 className="fw-bold mb-3">Đơn hàng của bạn</h6>
                            {items.map((i) => (
                                <div className="d-flex justify-content-between small mb-2" key={i.id}>
                                    <span>{i.name} × {i.quantity}</span>
                                    <span>{formatPrice(i.price * i.quantity)}</span>
                                </div>
                            ))}
                            <hr />
                            <div className="d-flex justify-content-between fw-bold">
                                <span>Tổng cộng</span>
                                <span className="text-primary fs-5">{formatPrice(totalPrice)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;
