import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import appointmentService from '../../services/appointmentService';

function Appointment() {
    const { customer, isLoggedIn } = useAuth();

    const [services, setServices] = useState([]);
    const [form, setForm] = useState({
        fullName: customer?.fullName || '',
        phone: customer?.phone || '',
        vehicleInfo: '',
        serviceType: '',
        appointmentDate: '',
        notes: '',
    });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);

    // Nạp danh sách loại dịch vụ từ Web API
    useEffect(() => {
        appointmentService.getServices()
            .then((data) => setServices(data || []))
            .catch(() => setServices([]));
    }, []);

    const validate = () => {
        const e = {};
        if (!form.fullName.trim()) e.fullName = 'Vui lòng nhập họ tên';
        if (!form.phone.trim()) e.phone = 'Vui lòng nhập số điện thoại';
        if (!form.vehicleInfo.trim()) e.vehicleInfo = 'Vui lòng nhập thông tin xe';
        if (!form.serviceType) e.serviceType = 'Vui lòng chọn loại dịch vụ';
        if (!form.appointmentDate) e.appointmentDate = 'Vui lòng chọn ngày giờ hẹn';
        else if (new Date(form.appointmentDate) < new Date()) e.appointmentDate = 'Thời gian hẹn phải ở tương lai';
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
                customerId: isLoggedIn ? customer.id : null,
                fullName: form.fullName,
                phone: form.phone,
                vehicleInfo: form.vehicleInfo,
                serviceType: form.serviceType,
                appointmentDate: form.appointmentDate,
                notes: form.notes,
            };
            const result = await appointmentService.book(payload);
            setSuccess(result);
        } catch (err) {
            setServerError(err.response?.data?.message || 'Đặt lịch thất bại, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    if (success) return (
        <div className="container py-5 text-center">
            <i className="fas fa-calendar-check fa-3x text-success mb-3"></i>
            <h4 className="text-success fw-bold">Đặt lịch thành công!</h4>
            <p>Mã lịch hẹn của bạn: <strong>#{success.appointmentId}</strong></p>
            <p className="text-muted">{success.message}</p>
            <Link to="/" className="btn btn-primary mt-2">Về trang chủ</Link>
        </div>
    );

    return (
        <div className="container py-4">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <h3 className="fw-bold mb-1">Đặt lịch bảo dưỡng tại gara</h3>
                    <p className="text-muted">Đặt lịch mang xe đến AutoCare để thay nhớt, thay lốp, kiểm tra & bảo dưỡng.</p>

                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            {serverError && <div className="alert alert-danger py-2">{serverError}</div>}
                            {!isLoggedIn && (
                                <div className="alert alert-info py-2 small">
                                    Bạn có thể đặt lịch không cần đăng nhập. <Link to="/login">Đăng nhập</Link> để nhận email xác nhận.
                                </div>
                            )}
                            <form onSubmit={handleSubmit} noValidate>
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label">Họ tên *</label>
                                        <input className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                                            value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                                        <div className="invalid-feedback">{errors.fullName}</div>
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label">Số điện thoại *</label>
                                        <input className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                                        <div className="invalid-feedback">{errors.phone}</div>
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Thông tin xe *</label>
                                    <input className={`form-control ${errors.vehicleInfo ? 'is-invalid' : ''}`}
                                        placeholder="Vd: Honda Wave Alpha 2019, biển số 59X1-12345"
                                        value={form.vehicleInfo} onChange={(e) => setForm({ ...form, vehicleInfo: e.target.value })} />
                                    <div className="invalid-feedback">{errors.vehicleInfo}</div>
                                </div>
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label">Loại dịch vụ *</label>
                                        <select className={`form-select ${errors.serviceType ? 'is-invalid' : ''}`}
                                            value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })}>
                                            <option value="">-- Chọn dịch vụ --</option>
                                            {services.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        <div className="invalid-feedback">{errors.serviceType}</div>
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label">Ngày giờ hẹn *</label>
                                        <input type="datetime-local" className={`form-control ${errors.appointmentDate ? 'is-invalid' : ''}`}
                                            value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} />
                                        <div className="invalid-feedback">{errors.appointmentDate}</div>
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Ghi chú</label>
                                    <textarea className="form-control" rows="2" placeholder="Mô tả thêm tình trạng xe (nếu có)"
                                        value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}></textarea>
                                </div>
                                <button className="btn btn-primary w-100" disabled={loading}>
                                    {loading ? 'Đang gửi...' : 'Đặt lịch ngay'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Appointment;
