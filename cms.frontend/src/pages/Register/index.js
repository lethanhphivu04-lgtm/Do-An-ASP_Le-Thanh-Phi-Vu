import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import customerService from '../../services/customerService';
import { useAuth } from '../../context/AuthContext';
import PasswordStrengthMeter, { evaluatePassword } from '../../components/PasswordStrengthMeter';
import LegalLinks from '../../components/LegalConsent';

function Register() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', password: '', confirm: '' });
    const [step, setStep] = useState('form');      // 'form' = nhập thông tin | 'otp' = xác thực email
    const [otp, setOtp] = useState('');
    const [showPwd, setShowPwd] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState(null);
    const [info, setInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [cooldown, setCooldown] = useState(0);   // đếm ngược cho nút "Gửi lại mã"
    const [agreed, setAgreed] = useState(false);   // đồng ý Điều khoản & Chính sách (bắt buộc)

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    // Đếm ngược thời gian cho phép gửi lại OTP
    useEffect(() => {
        if (cooldown <= 0) return undefined;
        const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    const confirmMismatch = form.confirm.length > 0 && form.password !== form.confirm;

    // Kiểm tra dữ liệu trước khi gửi OTP
    const validateForm = () => {
        if (!form.fullName.trim()) return 'Vui lòng nhập họ tên.';
        if (!form.email.trim()) return 'Vui lòng nhập email.';
        if (form.password.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
        if (evaluatePassword(form.password).score === 0) return 'Mật khẩu quá yếu, hãy thêm chữ hoa, số hoặc ký tự đặc biệt.';
        if (form.password !== form.confirm) return 'Mật khẩu xác nhận không khớp.';
        if (!agreed) return 'Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật để tiếp tục.';
        return null;
    };

    // Bước 1: gửi mã OTP về email
    const sendOtp = async () => {
        setError(null); setInfo(null); setLoading(true);
        try {
            const res = await customerService.sendOtp({ email: form.email, fullName: form.fullName });
            setStep('otp');
            setCooldown(60);
            setInfo(res.message);
            if (res.devOtp) setOtp(res.devOtp); // chế độ demo: tự điền mã cho tiện
        } catch (err) {
            setError(err.response?.data?.message || 'Không gửi được mã OTP. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        const msg = validateForm();
        if (msg) { setError(msg); return; }
        sendOtp();
    };

    // Bước 2: xác thực OTP + tạo tài khoản
    const handleRegister = async (e) => {
        e.preventDefault();
        setError(null);
        if (otp.trim().length !== 6) { setError('Mã OTP gồm 6 chữ số.'); return; }
        setLoading(true);
        try {
            const customer = await customerService.register({
                fullName: form.fullName, email: form.email, phone: form.phone,
                address: form.address, password: form.password, otp: otp.trim(),
                agreed,
            });
            login(customer); // đăng ký xong tự đăng nhập
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Đăng ký thất bại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ac-auth-wrap">
            <div className="ac-auth-card">
                <div className="ac-auth-logo">
                    <i className="fas fa-car-side" aria-hidden="true"></i>AutoCare
                </div>

                <h1 className="h5 fw-bold text-center mb-1" style={{ color: 'var(--ac-ink)' }}>
                    {step === 'form' ? 'Tạo tài khoản mới' : 'Xác thực email'}
                </h1>
                <p className="text-center mb-4" style={{ color: 'var(--ac-text-2)', fontSize: '.88rem' }}>
                    {step === 'form'
                        ? 'Đăng ký để mua sắm và đặt lịch chăm sóc xe'
                        : <>Nhập mã 6 số đã gửi tới <strong>{form.email}</strong></>}
                </p>

                {error && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3" role="alert">
                        <i className="fas fa-circle-exclamation" aria-hidden="true"></i>
                        <span>{error}</span>
                    </div>
                )}
                {info && step === 'otp' && (
                    <div className="alert alert-success d-flex align-items-center gap-2 py-2 mb-3" role="alert">
                        <i className="fas fa-envelope-circle-check" aria-hidden="true"></i>
                        <span>{info}</span>
                    </div>
                )}

                {step === 'form' ? (
                    <form onSubmit={handleFormSubmit} noValidate>
                        <div className="mb-3">
                            <label className="form-label">Họ tên</label>
                            <input className="form-control" required value={form.fullName} onChange={set('fullName')} autoComplete="name" />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-control" required value={form.email} onChange={set('email')} autoComplete="email" placeholder="ten@email.com" />
                        </div>
                        <div className="row g-3 mb-3">
                            <div className="col-6">
                                <label className="form-label">Điện thoại</label>
                                <input className="form-control" value={form.phone} onChange={set('phone')} autoComplete="tel" />
                            </div>
                            <div className="col-6">
                                <label className="form-label">Địa chỉ</label>
                                <input className="form-control" value={form.address} onChange={set('address')} autoComplete="street-address" />
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Mật khẩu</label>
                            <div className="input-group">
                                <input
                                    type={showPwd ? 'text' : 'password'}
                                    className="form-control"
                                    placeholder="Tối thiểu 6 ký tự"
                                    required minLength={6} autoComplete="new-password"
                                    value={form.password} onChange={set('password')}
                                />
                                <button type="button" className="input-group-text"
                                    style={{ cursor: 'pointer', background: 'var(--ac-surface)', border: '1px solid var(--ac-border)', borderLeft: 'none' }}
                                    onClick={() => setShowPwd((v) => !v)}
                                    aria-label={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                                    <i className={`fas ${showPwd ? 'fa-eye-slash' : 'fa-eye'}`} style={{ color: 'var(--ac-muted)' }} aria-hidden="true"></i>
                                </button>
                            </div>
                            <PasswordStrengthMeter value={form.password} />
                        </div>

                        <div className="mb-4">
                            <label className="form-label">Xác nhận mật khẩu</label>
                            <div className="input-group">
                                <input
                                    type={showConfirm ? 'text' : 'password'}
                                    className={`form-control ${confirmMismatch ? 'is-invalid' : ''}`}
                                    placeholder="Nhập lại mật khẩu"
                                    required autoComplete="new-password"
                                    value={form.confirm} onChange={set('confirm')}
                                />
                                <button type="button" className="input-group-text"
                                    style={{ cursor: 'pointer', background: 'var(--ac-surface)', border: '1px solid var(--ac-border)', borderLeft: 'none' }}
                                    onClick={() => setShowConfirm((v) => !v)}
                                    aria-label={showConfirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                                    <i className={`fas ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`} style={{ color: 'var(--ac-muted)' }} aria-hidden="true"></i>
                                </button>
                            </div>
                            {confirmMismatch
                                ? <small className="text-danger d-block mt-1"><i className="fas fa-circle-xmark me-1"></i>Mật khẩu chưa khớp</small>
                                : form.confirm && <small className="text-success d-block mt-1"><i className="fas fa-circle-check me-1"></i>Mật khẩu khớp</small>}
                        </div>

                        {/* Đồng ý Điều khoản & Chính sách — bắt buộc trước khi gửi OTP */}
                        <div className="form-check mb-3">
                            <input className="form-check-input" type="checkbox" id="reg-agree"
                                checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                            <label className="form-check-label small" htmlFor="reg-agree" style={{ color: 'var(--ac-text-2)' }}>
                                Tôi đã đọc và đồng ý với <LegalLinks />
                            </label>
                        </div>

                        <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={loading || !agreed}>
                            {loading
                                ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Đang gửi mã...</>
                                : 'Gửi mã xác thực'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegister} noValidate>
                        <div className="mb-3">
                            <label className="form-label">Mã OTP</label>
                            <input
                                type="text" inputMode="numeric" maxLength={6}
                                className="form-control ac-otp-input"
                                placeholder="------"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                autoFocus
                            />
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <button type="button" className="btn btn-link p-0 small" style={{ textDecoration: 'none' }}
                                onClick={() => { setStep('form'); setError(null); setInfo(null); }}>
                                <i className="fas fa-arrow-left me-1"></i>Sửa thông tin
                            </button>
                            <button type="button" className="btn btn-link p-0 small" style={{ textDecoration: 'none' }}
                                disabled={cooldown > 0 || loading} onClick={sendOtp}>
                                {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : 'Gửi lại mã'}
                            </button>
                        </div>

                        <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={loading}>
                            {loading
                                ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Đang xử lý...</>
                                : 'Xác nhận & Đăng ký'}
                        </button>
                    </form>
                )}

                <p className="text-center mt-4 mb-0" style={{ fontSize: '.88rem', color: 'var(--ac-text-2)' }}>
                    Đã có tài khoản? <Link to="/login" style={{ fontWeight: 600 }}>Đăng nhập</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
