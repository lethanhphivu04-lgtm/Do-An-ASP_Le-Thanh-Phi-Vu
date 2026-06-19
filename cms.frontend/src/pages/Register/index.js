import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import customerService from '../../services/customerService';
import { useAuth } from '../../context/AuthContext';

function Register() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', password: '' });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const customer = await customerService.register(form);
            login(customer); // đăng ký xong tự đăng nhập
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Đăng ký thất bại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5" style={{ maxWidth: 460 }}>
            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                    <h4 className="fw-bold text-center mb-4">Đăng ký tài khoản</h4>
                    {error && <div className="alert alert-danger py-2">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Họ tên</label>
                            <input className="form-control" required value={form.fullName} onChange={set('fullName')} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-control" required value={form.email} onChange={set('email')} />
                        </div>
                        <div className="row">
                            <div className="col-6 mb-3">
                                <label className="form-label">Điện thoại</label>
                                <input className="form-control" value={form.phone} onChange={set('phone')} />
                            </div>
                            <div className="col-6 mb-3">
                                <label className="form-label">Địa chỉ</label>
                                <input className="form-control" value={form.address} onChange={set('address')} />
                            </div>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Mật khẩu (tối thiểu 6 ký tự)</label>
                            <input type="password" className="form-control" required minLength={6}
                                value={form.password} onChange={set('password')} />
                        </div>
                        <button className="btn btn-primary w-100" disabled={loading}>
                            {loading ? 'Đang xử lý...' : 'Đăng ký'}
                        </button>
                    </form>
                    <p className="text-center small mt-3 mb-0">
                        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;
