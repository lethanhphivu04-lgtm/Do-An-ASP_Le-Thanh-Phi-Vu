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
        <div className="container py-5" style={{ maxWidth: 420 }}>
            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                    <h4 className="fw-bold text-center mb-2">Quên mật khẩu</h4>
                    <p className="text-muted small text-center mb-4">Nhập email đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.</p>
                    {message && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-control" required
                                value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <button className="btn btn-primary w-100" disabled={loading}>
                            {loading ? 'Đang gửi...' : 'Gửi liên kết đặt lại'}
                        </button>
                    </form>
                    <p className="text-center small mt-3 mb-0">
                        <Link to="/login">Quay lại đăng nhập</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
