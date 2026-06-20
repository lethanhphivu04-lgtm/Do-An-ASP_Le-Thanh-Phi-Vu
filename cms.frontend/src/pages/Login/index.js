import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import customerService from '../../services/customerService';
import { useAuth } from '../../context/AuthContext';

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const customer = await customerService.login(form);
            login(customer);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Đăng nhập thất bại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5" style={{ maxWidth: 420 }}>
            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                    <h4 className="fw-bold text-center mb-4">Đăng nhập</h4>
                    {error && <div className="alert alert-danger py-2">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-control" required
                                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Mật khẩu</label>
                            <input type="password" className="form-control" required
                                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                        </div>
                        <button className="btn btn-primary w-100" disabled={loading}>
                            {loading ? 'Đang xử lý...' : 'Đăng nhập'}
                        </button>
                    </form>
                    <p className="text-center small mt-3 mb-1">
                        <Link to="/forgot-password">Quên mật khẩu?</Link>
                    </p>
                    <p className="text-center small mb-0">
                        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
