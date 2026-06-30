import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import orderService from '../../services/orderService';
import customerService from '../../services/customerService';
import { formatPrice } from '../../utils/imageUrl';

/* ── Thông tin ngân hàng ────────────────────────────────────── */
const BANK_INFO = {
    bankName: 'Vietcombank',
    branch: 'Chi nhánh TP. Hồ Chí Minh',
    accountNumber: '1234 5678 9012',
    accountName: 'CÔNG TY AUTOCARE VIỆT NAM',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Vietcombank_logo.svg/200px-Vietcombank_logo.svg.png',
};

/* ── Chọn hình thức thanh toán ─────────────────────────────── */
function PaymentMethodPicker({ value, onChange }) {
    const methods = [
        { id: 0, icon: 'fa-money-bill-wave', label: 'Thanh toán khi nhận hàng', sub: 'Trả tiền mặt khi nhận hàng (COD)' },
        { id: 1, icon: 'fa-building-columns', label: 'Chuyển khoản ngân hàng', sub: 'Chuyển khoản trước — xử lý sau khi nhận' },
    ];
    return (
        <div className="mb-4">
            <label className="form-label fw-semibold">Hình thức thanh toán</label>
            <div className="d-flex flex-column gap-2">
                {methods.map((m) => (
                    <label key={m.id} className="d-flex align-items-start gap-3 p-3 rounded-3" style={{
                        border: `2px solid ${value === m.id ? 'var(--ac-accent)' : 'var(--ac-border)'}`,
                        background: value === m.id ? 'var(--ac-accent-100)' : 'var(--ac-surface)',
                        cursor: 'pointer', transition: 'border-color .15s, background .15s',
                    }}>
                        <input type="radio" name="paymentMethod" value={m.id}
                            checked={value === m.id} onChange={() => onChange(m.id)} className="mt-1" />
                        <div>
                            <div className="fw-semibold" style={{ color: 'var(--ac-ink)' }}>
                                <i className={`fas ${m.icon} me-2`} style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                                {m.label}
                            </div>
                            <div style={{ fontSize: '.83rem', color: 'var(--ac-text-2)' }}>{m.sub}</div>
                        </div>
                    </label>
                ))}
            </div>
        </div>
    );
}

/* ── Thẻ thông tin ngân hàng ────────────────────────────────── */
function BankInfoCard({ total }) {
    const [copied, setCopied] = useState(false);
    const copy = (text) => {
        navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
    };
    return (
        <div className="rounded-3 p-3 mb-4"
            style={{ border: '1.5px dashed var(--ac-accent)', background: 'var(--ac-accent-100)' }}>
            <div className="d-flex align-items-center gap-2 mb-3">
                <i className="fas fa-circle-info" style={{ color: 'var(--ac-accent)' }}></i>
                <span className="fw-semibold" style={{ color: 'var(--ac-ink)' }}>Thông tin chuyển khoản</span>
            </div>
            <div className="d-flex align-items-center gap-3 mb-3">
                <img src={BANK_INFO.logo} alt={BANK_INFO.bankName} height="28" style={{ objectFit: 'contain' }} />
                <div>
                    <div className="fw-bold" style={{ color: 'var(--ac-ink)', fontSize: '.95rem' }}>{BANK_INFO.bankName}</div>
                    <div style={{ fontSize: '.78rem', color: 'var(--ac-text-2)' }}>{BANK_INFO.branch}</div>
                </div>
            </div>
            <table style={{ width: '100%', fontSize: '.88rem' }}>
                <tbody>
                    {[
                        { label: 'Số tài khoản', value: BANK_INFO.accountNumber },
                        { label: 'Chủ tài khoản', value: BANK_INFO.accountName },
                        { label: 'Số tiền', value: formatPrice(total) },
                        { label: 'Nội dung CK', value: 'AutoCare - Thanh toan don hang' },
                    ].map((row) => (
                        <tr key={row.label}>
                            <td style={{ color: 'var(--ac-text-2)', paddingBottom: 6, width: '42%' }}>{row.label}</td>
                            <td style={{ color: 'var(--ac-ink)', fontWeight: 600, paddingBottom: 6 }}>{row.value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <button type="button" className="btn btn-sm w-100 mt-2"
                style={{ background: 'var(--ac-accent)', color: '#fff', borderRadius: 8 }}
                onClick={() => copy(BANK_INFO.accountNumber)}>
                {copied
                    ? <><i className="fas fa-check me-1"></i>Đã sao chép!</>
                    : <><i className="fas fa-copy me-1"></i>Sao chép số tài khoản</>}
            </button>
        </div>
    );
}

/* ── Trang Checkout ─────────────────────────────────────────── */
function Checkout() {
    const { items, totalPrice, clearCart } = useCart();
    const { customer, isLoggedIn, updateCustomer } = useAuth();
    const [form, setForm] = useState({
        fullName: customer?.fullName || '',
        phone: customer?.phone || '',
        address: customer?.address || '',
        notes: '',
    });
    // Mặc định bật lưu hồ sơ nếu tài khoản chưa có SĐT/địa chỉ (giúp lần sau đặt nhanh hơn)
    const [saveInfo, setSaveInfo] = useState(!customer?.phone || !customer?.address);
    const [paymentMethod, setPaymentMethod] = useState(0);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);

    if (!isLoggedIn) return (
        <div className="container py-5 text-center">
            <i className="fas fa-user-lock fa-2x text-muted mb-3"></i>
            <h5>Vui lòng đăng nhập để đặt hàng</h5>
            <Link to="/login" className="btn btn-primary mt-3">Đăng nhập</Link>
        </div>
    );

    if (success) return (
        <div className="container py-5 text-center" style={{ maxWidth: 520, margin: '0 auto' }}>
            <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4"
                style={{ width: 80, height: 80, background: 'var(--ac-accent-100)' }}>
                <i className="fas fa-circle-check fa-2x" style={{ color: 'var(--ac-accent)' }}></i>
            </div>
            <h4 className="fw-bold mb-2" style={{ color: 'var(--ac-ink)' }}>Đặt hàng thành công!</h4>
            <p style={{ color: 'var(--ac-text-2)' }}>
                Mã đơn hàng: <strong style={{ color: 'var(--ac-ink)' }}>#{success.orderId}</strong>{' '}—{' '}
                Tổng tiền: <strong style={{ color: 'var(--ac-accent)' }}>{formatPrice(success.total)}</strong>
            </p>
            {success.paymentMethod === 1 && (
                <div className="alert text-start rounded-3 mt-3"
                    style={{ background: 'var(--ac-accent-100)', border: '1px solid var(--ac-accent)', color: 'var(--ac-ink)' }}>
                    <i className="fas fa-building-columns me-2" style={{ color: 'var(--ac-accent)' }}></i>
                    Vui lòng chuyển khoản <strong>{formatPrice(success.total)}</strong> đến{' '}
                    <strong>{BANK_INFO.bankName} — {BANK_INFO.accountNumber}</strong>.
                    Nội dung: <strong>AutoCare #{success.orderId}</strong>
                </div>
            )}
            <div className="d-flex gap-2 justify-content-center mt-4">
                <Link to="/orders" className="btn btn-outline-primary">Xem đơn hàng</Link>
                <Link to="/shop" className="btn btn-primary">Tiếp tục mua sắm</Link>
            </div>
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
                paymentMethod,
                notes: `Người nhận: ${form.fullName} - ĐT: ${form.phone} - Địa chỉ: ${form.address}. ${form.notes}`.trim(),
                items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
            };
            const result = await orderService.create(payload);

            // Lưu SĐT/địa chỉ vào tài khoản để lần sau tự điền (không để lỗi này làm hỏng đơn)
            if (saveInfo) {
                try {
                    const updated = await customerService.updateProfile(customer.id, {
                        fullName: form.fullName, phone: form.phone, address: form.address,
                    });
                    updateCustomer(updated);
                } catch { /* bỏ qua, đơn hàng vẫn thành công */ }
            }

            clearCart();
            setSuccess({ ...result, paymentMethod });
        } catch (err) {
            setServerError(err.response?.data?.message || 'Đặt hàng thất bại, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-4" style={{ maxWidth: 1000 }}>
            <h3 className="fw-bold mb-4" style={{ color: 'var(--ac-ink)' }}>
                <i className="fas fa-credit-card me-2" style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                Thanh toán
            </h3>
            <div className="row g-4">
                {/* Form giao hàng */}
                <div className="col-lg-7">
                    <div className="card border-0 shadow-sm rounded-3">
                        <div className="card-body p-4">
                            <h6 className="fw-bold mb-3" style={{ color: 'var(--ac-ink)' }}>
                                <i className="fas fa-truck me-2" style={{ color: 'var(--ac-accent)' }}></i>
                                Thông tin giao hàng
                            </h6>
                            {serverError && (
                                <div className="alert alert-danger d-flex gap-2 py-2">
                                    <i className="fas fa-circle-exclamation mt-1"></i><span>{serverError}</span>
                                </div>
                            )}
                            <form onSubmit={handleSubmit} noValidate>
                                <div className="mb-3">
                                    <label htmlFor="ck-name" className="form-label">Họ tên người nhận *</label>
                                    <input id="ck-name"
                                        className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                                        value={form.fullName}
                                        onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                                    <div className="invalid-feedback">{errors.fullName}</div>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="ck-phone" className="form-label">Số điện thoại *</label>
                                    <input id="ck-phone" type="tel"
                                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                                    <div className="invalid-feedback">{errors.phone}</div>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="ck-addr" className="form-label">Địa chỉ giao hàng *</label>
                                    <input id="ck-addr"
                                        className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                                        value={form.address}
                                        onChange={(e) => setForm({ ...form, address: e.target.value })} />
                                    <div className="invalid-feedback">{errors.address}</div>
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="ck-notes" className="form-label">Ghi chú</label>
                                    <textarea id="ck-notes" className="form-control" rows="2"
                                        placeholder="Yêu cầu đặc biệt, thời gian giao hàng..."
                                        value={form.notes}
                                        onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                                </div>

                                <div className="form-check mb-2">
                                    <input className="form-check-input" type="checkbox" id="ck-saveinfo"
                                        checked={saveInfo} onChange={(e) => setSaveInfo(e.target.checked)} />
                                    <label className="form-check-label small" htmlFor="ck-saveinfo">
                                        Lưu số điện thoại &amp; địa chỉ vào tài khoản để lần sau đặt nhanh hơn
                                    </label>
                                </div>

                                <hr className="my-3" />
                                <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />
                                {paymentMethod === 1 && <BankInfoCard total={totalPrice} />}

                                <button type="submit" className="btn btn-primary w-100 btn-lg"
                                    disabled={loading} style={{ borderRadius: 10 }}>
                                    {loading
                                        ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Đang xử lý...</>
                                        : <><i className="fas fa-check-circle me-2" aria-hidden="true"></i>Đặt hàng</>}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Tóm tắt đơn */}
                <div className="col-lg-5">
                    <div className="card border-0 shadow-sm rounded-3 sticky-top" style={{ top: 80 }}>
                        <div className="card-body p-4">
                            <h6 className="fw-bold mb-3" style={{ color: 'var(--ac-ink)' }}>
                                <i className="fas fa-receipt me-2" style={{ color: 'var(--ac-accent)' }}></i>
                                Đơn hàng của bạn
                            </h6>
                            <div style={{ maxHeight: 260, overflowY: 'auto' }}>
                                {items.map((i) => (
                                    <div className="d-flex justify-content-between align-items-start small mb-2 gap-2" key={i.id}>
                                        <span style={{ color: 'var(--ac-ink)', flex: 1 }}>
                                            {i.name}
                                            <span className="ms-1" style={{ color: 'var(--ac-text-2)' }}>× {i.quantity}</span>
                                        </span>
                                        <span className="fw-semibold text-nowrap">{formatPrice(i.price * i.quantity)}</span>
                                    </div>
                                ))}
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between mb-1 small" style={{ color: 'var(--ac-text-2)' }}>
                                <span>Tạm tính</span><span>{formatPrice(totalPrice)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2 small" style={{ color: 'var(--ac-text-2)' }}>
                                <span>Phí giao hàng</span>
                                <span className="text-success fw-semibold">Miễn phí</span>
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between fw-bold">
                                <span style={{ color: 'var(--ac-ink)' }}>Tổng cộng</span>
                                <span style={{ color: 'var(--ac-accent)', fontSize: '1.15rem' }}>{formatPrice(totalPrice)}</span>
                            </div>
                            {paymentMethod === 1 && (
                                <div className="mt-3 p-2 rounded-2 small"
                                    style={{ background: 'var(--ac-accent-100)', color: 'var(--ac-ink)' }}>
                                    <i className="fas fa-circle-info me-1" style={{ color: 'var(--ac-accent)' }}></i>
                                    Đơn sẽ xử lý sau khi nhận chuyển khoản.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;
