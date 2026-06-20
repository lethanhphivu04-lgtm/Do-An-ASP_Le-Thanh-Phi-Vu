import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import customerService from '../../services/customerService';

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const email = searchParams.get('email') || '';
    const token = searchParams.get('token') || '';

    const [form, setForm] = useState({ newPassword: '', confirm: '' });
    const [error, setError] = useState(null);
    const [done, setDone] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (form.newPassword.length < 6) { setError('Mật khẩu tối thiểu 6 ký tự.'); return; }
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
        <div className="container py-5 text-center">
            <h5 className="text-danger">Liên kết không hợp lệ</h5>
            <Link to="/forgot-password" className="btn btn-primary mt-3">Yêu cầu lại</Link>
        </div>
    );

    return (
        <div className="container py-5" style={{ maxWidth: 420 }}>
            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                    <h4 className="fw-bold text-center mb-4">Đặt lại mật khẩu</h4>
                    {done ? (
                        <div className="alert alert-success">Đặt lại mật khẩu thành công! Đang chuyển tới trang đăng nhập...</div>
                    ) : (
                        <>
                            {error && <div className="alert alert-danger py-2">{error}</div>}
                            <p className="text-muted small">Cho tài khoản: <strong>{email}</strong></p>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">Mật khẩu mới</label>
                                    <input type="password" className="form-control" required minLength={6}
                                        value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Xác nhận mật khẩu</label>
                                    <input type="password" className="form-control" required
                                        value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
                                </div>
                                <button className="btn btn-primary w-100" disabled={loading}>
                                    {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ResetPassword;
