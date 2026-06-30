import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import customerService from '../../services/customerService';
import { useAuth } from '../../context/AuthContext';
import LegalLinks from '../../components/LegalConsent';

// ── Cấu hình OAuth ───────────────────────────────────────────
// Tạo file .env ở thư mục cms.frontend với 2 biến:
//   REACT_APP_GOOGLE_CLIENT_ID=...   (từ console.cloud.google.com)
//   REACT_APP_FACEBOOK_APP_ID=...    (từ developers.facebook.com)
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
const FACEBOOK_APP_ID  = process.env.REACT_APP_FACEBOOK_APP_ID  || '';

// ── Nút Google ─────────────────────────────────────────────
function GoogleLoginBtn({ onSuccess, onError, loading }) {
    useEffect(() => {
        if (document.getElementById('google-gsi-script')) return;
        const script = document.createElement('script');
        script.id = 'google-gsi-script';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);
    }, []);

    const handleClick = () => {
        if (!window.google) { onError('Google chưa sẵn sàng, tải lại trang và thử lại.'); return; }
        if (!GOOGLE_CLIENT_ID) { onError('Chưa cấu hình Google Client ID.'); return; }
        const client = window.google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: 'openid email profile',
            callback: async (tokenResponse) => {
                if (tokenResponse.error) { onError('Đăng nhập Google thất bại.'); return; }
                try {
                    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                        headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                    });
                    const profile = await res.json();
                    onSuccess({
                        provider: 'google',
                        socialId: profile.sub,
                        email: profile.email,
                        fullName: profile.name,
                        avatarUrl: profile.picture,
                    });
                } catch {
                    onError('Không lấy được thông tin từ Google.');
                }
            },
        });
        client.requestAccessToken();
    };

    return (
        <button
            type="button"
            className="btn w-100 d-flex align-items-center justify-content-center gap-2"
            disabled={loading}
            onClick={handleClick}
            style={{
                border: '1.5px solid var(--ac-border)', background: '#fff',
                color: 'var(--ac-ink)', fontWeight: 500, borderRadius: 10, height: 44,
            }}
        >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.9 7.2v6h7.9c4.6-4.3 7.3-10.6 7.3-17.2z"/>
                <path fill="#34A853" d="M24 47c6.5 0 11.9-2.1 15.9-5.8l-7.9-6c-2.1 1.4-4.8 2.3-8 2.3-6.1 0-11.3-4.1-13.2-9.7H2.7v6.2C6.7 42.1 14.8 47 24 47z"/>
                <path fill="#FBBC05" d="M10.8 27.8c-.5-1.4-.7-2.8-.7-4.3s.3-2.9.7-4.3v-6.2H2.7C1 16.4 0 20.1 0 24s1 7.6 2.7 10.9l8.1-7.1z"/>
                <path fill="#EA4335" d="M24 9.5c3.4 0 6.5 1.2 8.9 3.5l6.7-6.7C35.9 2.6 30.5 0 24 0 14.8 0 6.7 4.9 2.7 12.1l8.1 6.2C12.7 13.6 17.9 9.5 24 9.5z"/>
            </svg>
            Đăng nhập bằng Google
        </button>
    );
}

// ── Nút Facebook ───────────────────────────────────────────
function FacebookLoginBtn({ onSuccess, onError, loading }) {
    useEffect(() => {
        if (document.getElementById('fb-sdk-script')) return;
        window.fbAsyncInit = function () {
            if (!FACEBOOK_APP_ID) return;
            window.FB.init({ appId: FACEBOOK_APP_ID, version: 'v19.0', xfbml: false, cookie: true });
        };
        const script = document.createElement('script');
        script.id = 'fb-sdk-script';
        script.src = 'https://connect.facebook.net/vi_VN/sdk.js';
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);
    }, []);

    const handleClick = () => {
        if (!window.FB) { onError('Facebook chưa sẵn sàng, tải lại trang và thử lại.'); return; }
        if (!FACEBOOK_APP_ID) { onError('Chưa cấu hình Facebook App ID.'); return; }
        window.FB.login((response) => {
            if (response.authResponse) {
                window.FB.api('/me', { fields: 'id,name,email' }, (profile) => {
                    onSuccess({
                        provider: 'facebook',
                        socialId: profile.id,
                        email: profile.email || `fb_${profile.id}@autocare.vn`,
                        fullName: profile.name,
                    });
                });
            } else {
                onError('Đăng nhập Facebook bị huỷ hoặc thất bại.');
            }
        }, { scope: 'email,public_profile' });
    };

    return (
        <button
            type="button"
            className="btn w-100 d-flex align-items-center justify-content-center gap-2"
            disabled={loading}
            onClick={handleClick}
            style={{
                border: '1.5px solid #1877F2', background: '#1877F2',
                color: '#fff', fontWeight: 500, borderRadius: 10, height: 44,
            }}
        >
            <i className="fab fa-facebook-f" aria-hidden="true"></i>
            Đăng nhập bằng Facebook
        </button>
    );
}

// ── Trang Login ────────────────────────────────────────────
function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPwd, setShowPwd] = useState(false);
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
            setError(err.response?.data?.message || 'Email hoặc mật khẩu không đúng.');
        } finally {
            setLoading(false);
        }
    };

    const handleSocialSuccess = useCallback(async (profile) => {
        setError(null);
        setLoading(true);
        try {
            const customer = await customerService.socialLogin(profile);
            login(customer);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Đăng nhập mạng xã hội thất bại.');
        } finally {
            setLoading(false);
        }
    }, [login, navigate]);

    const handleSocialError = useCallback((msg) => setError(msg), []);

    return (
        <div className="ac-auth-wrap">
            <div className="ac-auth-card">
                {/* Logo */}
                <div className="ac-auth-logo">
                    <i className="fas fa-car-side" aria-hidden="true"></i>AutoCare
                </div>

                <h1 className="h5 fw-bold text-center mb-1" style={{ color: 'var(--ac-ink)' }}>
                    Chào mừng trở lại
                </h1>
                <p className="text-center mb-4" style={{ color: 'var(--ac-text-2)', fontSize: '.88rem' }}>
                    Đăng nhập để tiếp tục mua sắm
                </p>

                {error && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3" role="alert">
                        <i className="fas fa-circle-exclamation" aria-hidden="true"></i>
                        <span>{error}</span>
                    </div>
                )}

                {/* Social buttons */}
                <div className="d-flex flex-column gap-2 mb-4">
                    <GoogleLoginBtn onSuccess={handleSocialSuccess} onError={handleSocialError} loading={loading} />
                    <FacebookLoginBtn onSuccess={handleSocialSuccess} onError={handleSocialError} loading={loading} />
                </div>

                {/* Divider */}
                <div className="d-flex align-items-center gap-2 mb-4">
                    <hr className="flex-grow-1 m-0" style={{ borderColor: 'var(--ac-border)' }} />
                    <span style={{ fontSize: '.8rem', color: 'var(--ac-text-2)', whiteSpace: 'nowrap' }}>
                        hoặc đăng nhập bằng email
                    </span>
                    <hr className="flex-grow-1 m-0" style={{ borderColor: 'var(--ac-border)' }} />
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-3">
                        <label htmlFor="login-email" className="form-label">Email</label>
                        <input
                            id="login-email"
                            type="email"
                            className="form-control"
                            placeholder="ten@email.com"
                            required
                            autoComplete="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                    </div>

                    <div className="mb-4">
                        <div className="d-flex justify-content-between mb-1">
                            <label htmlFor="login-pwd" className="form-label mb-0">Mật khẩu</label>
                            <Link to="/forgot-password" className="small" style={{ fontSize: '.8rem' }}>
                                Quên mật khẩu?
                            </Link>
                        </div>
                        <div className="input-group">
                            <input
                                id="login-pwd"
                                type={showPwd ? 'text' : 'password'}
                                className="form-control"
                                placeholder="••••••••"
                                required
                                autoComplete="current-password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                            <button
                                type="button"
                                className="input-group-text"
                                style={{ cursor: 'pointer', background: 'var(--ac-surface)', border: '1px solid var(--ac-border)', borderLeft: 'none' }}
                                onClick={() => setShowPwd((v) => !v)}
                                aria-label={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                            >
                                <i className={`fas ${showPwd ? 'fa-eye-slash' : 'fa-eye'}`} style={{ color: 'var(--ac-muted)' }} aria-hidden="true"></i>
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={loading}>
                        {loading
                            ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Đang xử lý...</>
                            : 'Đăng nhập'}
                    </button>
                </form>

                {/* Đồng ý thụ động — áp dụng cho cả đăng nhập email và Google/Facebook */}
                <p className="text-center mt-3 mb-0" style={{ fontSize: '.78rem', color: 'var(--ac-text-2)', lineHeight: 1.6 }}>
                    Bằng việc đăng nhập, bạn đồng ý với <LegalLinks />
                </p>

                <p className="text-center mt-3 mb-0" style={{ fontSize: '.88rem', color: 'var(--ac-text-2)' }}>
                    Chưa có tài khoản?{' '}
                    <Link to="/register" style={{ fontWeight: 600 }}>Đăng ký miễn phí</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
