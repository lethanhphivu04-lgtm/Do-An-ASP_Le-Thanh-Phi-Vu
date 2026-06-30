import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import customerService from '../../services/customerService';
import PasswordStrengthMeter, { evaluatePassword } from '../../components/PasswordStrengthMeter';

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const email = searchParams.get('email') || '';
    const token = searchParams.get('token') || '';

    const [form, setForm] = useState({ newPassword: '', confirm: '' });
    const [showPwd, setShowPwd] = useState(false);
    const [error, setError] = useState(null);
    const [done, setDone] = useState(false);
    const [loading, setLoading] = useState(false);

    const confirmMismatch = form.confirm.length > 0 && form.newPassword !== form.confirm;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (form.newPassword.length < 6) { setError('Mật khẩu tối thiểu 6 ký tự.'); return; }
        if (evaluatePassword(form.newPassword).score === 0) { setError('Mật khẩu quá yếu, hãy thêm chữ hoa, số hoặc ký tự đặc biệt.'); return; }
        if (form.newPassword !== form.confirm) { setError('Mật khẩu xác nhận không khớp.'); return; }
        setLoading(true);
        try {
            await customerService.resetPassword({ email, token, newPassword: form.newPassword });
            setDone(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Đặt lại mật khẩu thất bại.');
        } finally {
            setLoading(false);
        }
    };

    if (!email || !token) return (
        <div className="ac-auth-wrap">
            <div className="ac-auth-card text-center">
                <div className="ac-auth-logo"><i className="fas fa-car-side" aria-hidden="true"></i>AutoCare</div>
                <i className="fas fa-link-slash fa-2x mb-3" style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                <h1 className="h5 fw-bold mb-2" style={{ color: 'var(--ac-ink)' }}>Liên kết không hợp lệ</h1>
                <p className="mb-4" style={{ color: 'var(--ac-text-2)', fontSize: '.88rem' }}>
                    Liên kết đặt lại mật khẩu thiếu thông tin hoặc đã hỏng.
                </p>
                <Link to="/forgot-password" className="btn btn-primary w-100 btn-lg">Yêu cầu liên kết mới</Link>
            </div>
        </div>
    );

    return (
        <div className="ac-auth-wrap">
            <div className="ac-auth-card">
                <div className="ac-auth-logo">
                    <i className="fas fa-car-side" aria-hidden="true"></i>AutoCare
                </div>

                <h1 className="h5 fw-bold text-center mb-1" style={{ color: 'var(--ac-ink)' }}>
                    Đặt lại mật khẩu
                </h1>

                {done ? (
                    <div className="alert alert-success d-flex align-items-center gap-2 py-2 mt-3" role="alert">
                        <i className="fas fa-circle-check" aria-hidden="true"></i>
                        <span>Đặt lại mật khẩu thành công! Đang chuyển tới trang đăng nhập...</span>
                    </div>
                ) : (
                    <>
                        <p className="text-center mb-4" style={{ color: 'var(--ac-text-2)', fontSize: '.88rem' }}>
                            Cho tài khoản <strong>{email}</strong>
                        </p>

                        {error && (
                            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3" role="alert">
                                <i className="fas fa-circle-exclamation" aria-hidden="true"></i>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate>
                            <div className="mb-3">
                                <label className="form-label">Mật khẩu mới</label>
                                <div className="input-group">
                                    <input
                                        type={showPwd ? 'text' : 'password'}
                                        className="form-control"
                                        placeholder="Tối thiểu 6 ký tự"
                                        required minLength={6} autoComplete="new-password"
                                        value={form.newPassword}
                                        onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                                    />
                                    <button type="button" className="input-group-text"
                                        style={{ cursor: 'pointer', background: 'var(--ac-surface)', border: '1px solid var(--ac-border)', borderLeft: 'none' }}
                                        onClick={() => setShowPwd((v) => !v)}
                                        aria-label={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                                        <i className={`fas ${showPwd ? 'fa-eye-slash' : 'fa-eye'}`} style={{ color: 'var(--ac-muted)' }} aria-hidden="true"></i>
                                    </button>
                                </div>
                                <PasswordStrengthMeter value={form.newPassword} />
                            </div>

                            <div className="mb-4">
                                <label className="form-label">Xác nhận mật khẩu</label>
                                <input
                                    type={showPwd ? 'text' : 'password'}
                                    className={`form-control ${confirmMismatch ? 'is-invalid' : ''}`}
                                    placeholder="Nhập lại mật khẩu"
                                    required autoComplete="new-password"
                                    value={form.confirm}
                                    onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                                />
                                {confirmMismatch
                                    ? <small className="text-danger d-block mt-1"><i className="fas fa-circle-xmark me-1"></i>Mật khẩu chưa khớp</small>
                                    : form.confirm && <small className="text-success d-block mt-1"><i className="fas fa-circle-check me-1"></i>Mật khẩu khớp</small>}
                            </div>

                            <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={loading}>
                                {loading
                                    ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Đang xử lý...</>
                                    : 'Đặt lại mật khẩu'}
                            </button>
                        </form>

                        <p className="text-center mt-4 mb-0" style={{ fontSize: '.88rem', color: 'var(--ac-text-2)' }}>
                            <Link to="/login" style={{ fontWeight: 600 }}>Quay lại đăng nhập</Link>
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}

export default ResetPassword;
