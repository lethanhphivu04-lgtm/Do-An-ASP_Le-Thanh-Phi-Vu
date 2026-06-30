import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import customerService from '../../services/customerService';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setLoading(true);
        try {
            const res = await customerService.forgotPassword({ email });
            setMessage({ type: 'success', text: res.message });
        } catch (err) {
            setMessage({ type: 'danger', text: err.response?.data?.message || 'Có lỗi xảy ra.' });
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
                    Quên mật khẩu
                </h1>
                <p className="text-center mb-4" style={{ color: 'var(--ac-text-2)', fontSize: '.88rem' }}>
                    Nhập email đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
                </p>

                {message && (
                    <div className={`alert alert-${message.type} d-flex align-items-center gap-2 py-2 mb-3`} role="alert">
                        <i className={`fas ${message.type === 'success' ? 'fa-envelope-circle-check' : 'fa-circle-exclamation'}`} aria-hidden="true"></i>
                        <span>{message.text}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-4">
                        <label htmlFor="fp-email" className="form-label">Email</label>
                        <input id="fp-email" type="email" className="form-control" placeholder="ten@email.com" required
                            autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={loading}>
                        {loading
                            ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Đang gửi...</>
                            : 'Gửi liên kết đặt lại'}
                    </button>
                </form>

                <p className="text-center mt-4 mb-0" style={{ fontSize: '.88rem', color: 'var(--ac-text-2)' }}>
                    <Link to="/login" style={{ fontWeight: 600 }}>Quay lại đăng nhập</Link>
                </p>
            </div>
        </div>
    );
}

export default ForgotPassword;
