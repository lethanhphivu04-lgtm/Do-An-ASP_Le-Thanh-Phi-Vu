import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import appointmentService from '../../services/appointmentService';
import customerVehicleService from '../../services/customerVehicleService';

const STEPS = ['Loại xe', 'Dịch vụ', 'Ngày giờ', 'Thông tin'];

// Các loại xe cho bước 1 (radio dạng card)
const VEHICLE_TYPES = [
    { value: 'Xe máy', icon: 'fa-motorcycle' },
    { value: 'Ô tô', icon: 'fa-car-side' },
    { value: 'Xe tải', icon: 'fa-truck' },
];
const TYPE_ICON = Object.fromEntries(VEHICLE_TYPES.map((t) => [t.value, t.icon]));

// Thanh tiến trình 4 bước
function Stepper({ current }) {
    return (
        <div className="ac-stepper mb-4">
            {STEPS.map((label, i) => (
                <div key={i} className={`ac-step ${i < current ? 'done' : ''} ${i === current ? 'active' : ''}`}>
                    <div className="ac-step-dot">{i < current ? <i className="fas fa-check"></i> : i + 1}</div>
                    <span className="ac-step-label">{label}</span>
                </div>
            ))}
        </div>
    );
}

function Appointment() {
    const { customer, isLoggedIn } = useAuth();

    const [step, setStep] = useState(0);
    const [services, setServices] = useState([]);
    const [slots, setSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [savedVehicles, setSavedVehicles] = useState([]);
    const [selectedVehicleId, setSelectedVehicleId] = useState(null); // xe đã lưu đang chọn
    const [saveVehicle, setSaveVehicle] = useState(false);             // tick "lưu xe này vào tài khoản"

    const [form, setForm] = useState({
        fullName: customer?.fullName || '',
        phone: customer?.phone || '',
        vehicleType: '',
        vehicleInfo: '',
        serviceType: '',
        appointmentSlotId: null,
        appointmentDate: '', // ISO của khung đã chọn — chỉ để hiển thị tóm tắt
        notes: '',
    });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);

    const set = (patch) => setForm((f) => ({ ...f, ...patch }));

    // Nạp danh sách loại dịch vụ + khung giờ trống từ Web API
    useEffect(() => {
        appointmentService.getServices().then((d) => setServices(d || [])).catch(() => setServices([]));
        setSlotsLoading(true);
        appointmentService.getSlots()
            .then((d) => setSlots(d || []))
            .catch(() => setSlots([]))
            .finally(() => setSlotsLoading(false));
    }, []);

    // Điền nhanh từ một xe đã lưu
    const pickSaved = useCallback((v) => {
        setSelectedVehicleId(v.id);
        setSaveVehicle(false);
        set({
            vehicleType: v.vehicleType,
            vehicleInfo: v.licensePlate ? `${v.name}, biển số ${v.licensePlate}` : v.name,
        });
    }, []);

    // Nạp "Xe của tôi" khi đã đăng nhập — tự điền xe gần nhất để khỏi nhập lại
    useEffect(() => {
        if (!isLoggedIn || !customer?.id) { setSavedVehicles([]); return; }
        customerVehicleService.getByCustomer(customer.id)
            .then((list) => {
                setSavedVehicles(list || []);
                if (list && list.length > 0) pickSaved(list[0]); // tự chọn xe gần nhất
            })
            .catch(() => setSavedVehicles([]));
    }, [isLoggedIn, customer?.id, pickSaved]);

    // Khi khách tự sửa thông tin xe -> bỏ liên kết với xe đã lưu (coi như xe mới)
    const editVehicleField = (patch) => { setSelectedVehicleId(null); set(patch); };

    // Gom các khung giờ theo ngày để hiển thị
    const slotDays = useMemo(() => {
        const map = new Map();
        for (const s of slots) {
            const d = new Date(s.startTime);
            const key = d.toDateString();
            if (!map.has(key)) map.set(key, { date: d, items: [] });
            map.get(key).items.push(s);
        }
        return Array.from(map.values());
    }, [slots]);

    const fmtTime = (iso) => new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const fmtDateLong = (d) => d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });

    // Kiểm tra hợp lệ theo từng bước
    const validateStep = (s) => {
        const e = {};
        if (s === 0) {
            if (!form.vehicleType) e.vehicleType = 'Vui lòng chọn loại xe';
            if (!form.vehicleInfo.trim()) e.vehicleInfo = 'Vui lòng nhập thông tin xe';
        }
        if (s === 1 && !form.serviceType) e.serviceType = 'Vui lòng chọn loại dịch vụ';
        if (s === 2 && !form.appointmentSlotId) e.appointmentSlotId = 'Vui lòng chọn một khung giờ';
        if (s === 3) {
            if (!form.fullName.trim()) e.fullName = 'Vui lòng nhập họ tên';
            if (!form.phone.trim()) e.phone = 'Vui lòng nhập số điện thoại';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const next = () => { if (validateStep(step)) setStep((s) => Math.min(STEPS.length - 1, s + 1)); };
    const back = () => setStep((s) => Math.max(0, s - 1));

    const handleSubmit = async () => {
        setServerError(null);
        for (let s = 0; s <= 3; s++) {
            if (!validateStep(s)) { setStep(s); return; }
        }
        setLoading(true);
        try {
            const payload = {
                customerId: isLoggedIn ? customer.id : null,
                fullName: form.fullName,
                phone: form.phone,
                vehicleInfo: `[${form.vehicleType}] ${form.vehicleInfo}`.trim(),
                serviceType: form.serviceType,
                appointmentSlotId: form.appointmentSlotId,
                notes: form.notes,
            };
            const result = await appointmentService.book(payload);

            // Lưu xe vào tài khoản nếu khách yêu cầu (không để lỗi này ảnh hưởng kết quả đặt lịch)
            if (saveVehicle && isLoggedIn && !selectedVehicleId) {
                try {
                    await customerVehicleService.create({
                        customerId: customer.id,
                        vehicleType: form.vehicleType,
                        name: form.vehicleInfo,
                    });
                } catch { /* bỏ qua */ }
            }
            setSuccess(result);
        } catch (err) {
            setServerError(err.response?.data?.message || 'Đặt lịch thất bại, vui lòng thử lại.');
            // Khung giờ có thể vừa bị đầy/đóng -> tải lại danh sách khung
            appointmentService.getSlots().then((d) => setSlots(d || [])).catch(() => {});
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
                    <h3 className="section-title mb-1">Đặt lịch bảo dưỡng</h3>
                    <p className="text-muted">Đặt lịch mang xe đến AutoCare để thay nhớt, thay lốp, kiểm tra &amp; bảo dưỡng.</p>

                    <div className="ac-panel p-4">
                        <Stepper current={step} />

                        {serverError && <div className="alert alert-danger py-2">{serverError}</div>}
                        {!isLoggedIn && step === 0 && (
                            <div className="alert alert-info py-2 small">
                                Bạn có thể đặt lịch không cần đăng nhập. <Link to="/login">Đăng nhập</Link> để lưu "Xe của tôi" và nhận email xác nhận.
                            </div>
                        )}

                        {/* ===== Bước 1: Loại xe ===== */}
                        {step === 0 && (
                            <div>
                                {/* Xe đã lưu — điền nhanh để khỏi nhập lại */}
                                {isLoggedIn && savedVehicles.length > 0 && (
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Xe của tôi</label>
                                        <div className="d-flex flex-wrap gap-2">
                                            {savedVehicles.map((v) => (
                                                <button type="button" key={v.id}
                                                    className={`btn btn-sm ${selectedVehicleId === v.id ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => pickSaved(v)}>
                                                    <i className={`fas ${TYPE_ICON[v.vehicleType] || 'fa-car-side'} me-1`}></i>
                                                    {v.name}
                                                </button>
                                            ))}
                                        </div>
                                        <small className="text-muted">Bấm để điền nhanh, hoặc nhập xe khác bên dưới. Quản lý xe trong <Link to="/account">tài khoản</Link>.</small>
                                    </div>
                                )}

                                <label className="form-label fw-semibold">Chọn loại xe *</label>
                                <div className="row g-3 mb-2">
                                    {VEHICLE_TYPES.map((t) => (
                                        <div className="col-4" key={t.value}>
                                            <div className={`choice-card ${form.vehicleType === t.value ? 'selected' : ''}`}
                                                onClick={() => editVehicleField({ vehicleType: t.value })}>
                                                <i className={`fas ${t.icon} mb-2`}></i>
                                                <div className="fw-semibold">{t.value}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {errors.vehicleType && <div className="text-danger small mb-2">{errors.vehicleType}</div>}

                                <label className="form-label fw-semibold mt-2">Thông tin xe *</label>
                                <input className={`form-control ${errors.vehicleInfo ? 'is-invalid' : ''}`}
                                    placeholder="Vd: Honda Wave Alpha 2019, biển số 59X1-12345"
                                    value={form.vehicleInfo} onChange={(e) => editVehicleField({ vehicleInfo: e.target.value })} />
                                <div className="invalid-feedback">{errors.vehicleInfo}</div>

                                {/* Lưu xe mới vào tài khoản */}
                                {isLoggedIn && !selectedVehicleId && form.vehicleInfo.trim() && (
                                    <div className="form-check mt-2">
                                        <input className="form-check-input" type="checkbox" id="saveVehicle"
                                            checked={saveVehicle} onChange={(e) => setSaveVehicle(e.target.checked)} />
                                        <label className="form-check-label small" htmlFor="saveVehicle">
                                            Lưu xe này vào "Xe của tôi" để lần sau khỏi nhập lại
                                        </label>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ===== Bước 2: Dịch vụ ===== */}
                        {step === 1 && (
                            <div>
                                <label className="form-label fw-semibold">Chọn dịch vụ / phụ tùng cần thay *</label>
                                <div className="row g-3">
                                    {services.map((s) => (
                                        <div className="col-md-6" key={s}>
                                            <div className={`choice-card ${form.serviceType === s ? 'selected' : ''}`}
                                                onClick={() => set({ serviceType: s })}>
                                                <i className="fas fa-screwdriver-wrench mb-2"></i>
                                                <div className="fw-semibold">{s}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {errors.serviceType && <div className="text-danger small mt-2">{errors.serviceType}</div>}
                            </div>
                        )}

                        {/* ===== Bước 3: Ngày giờ — chọn khung giờ do gara mở ===== */}
                        {step === 2 && (
                            <div>
                                <label className="form-label fw-semibold">Chọn khung giờ còn trống *</label>
                                {slotsLoading ? (
                                    <p className="text-muted py-3">Đang tải khung giờ...</p>
                                ) : slotDays.length === 0 ? (
                                    <div className="text-center text-muted py-4">
                                        <i className="fas fa-calendar-xmark fa-2x mb-2"></i>
                                        <p className="mb-0">Hiện chưa có khung giờ trống. Vui lòng quay lại sau hoặc liên hệ gara 1900 1234.</p>
                                    </div>
                                ) : (
                                    <div className="slot-picker">
                                        {slotDays.map((day) => (
                                            <div key={day.date.toDateString()} className="mb-3">
                                                <div className="fw-semibold text-capitalize mb-2">
                                                    <i className="fas fa-calendar-day text-accent me-1"></i> {fmtDateLong(day.date)}
                                                </div>
                                                <div className="d-flex flex-wrap gap-2">
                                                    {day.items.map((s) => (
                                                        <button type="button" key={s.id}
                                                            className={`btn btn-sm ${form.appointmentSlotId === s.id ? 'btn-accent' : 'btn-outline-secondary'}`}
                                                            onClick={() => set({ appointmentSlotId: s.id, appointmentDate: s.startTime })}
                                                            title={`Còn ${s.remaining} chỗ`}>
                                                            {fmtTime(s.startTime)}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {errors.appointmentSlotId && <div className="text-danger small mt-1">{errors.appointmentSlotId}</div>}
                                <div className="form-text">Gara làm việc 8:00 – 18:00 hằng ngày. Mỗi khung giờ nhận số lượng xe có hạn.</div>
                            </div>
                        )}

                        {/* ===== Bước 4: Thông tin cá nhân ===== */}
                        {step === 3 && (
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Họ tên *</label>
                                    <input className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                                        value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} />
                                    <div className="invalid-feedback">{errors.fullName}</div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">Số điện thoại *</label>
                                    <input className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                        value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
                                    <div className="invalid-feedback">{errors.phone}</div>
                                </div>
                                <div className="col-12 mb-2">
                                    <label className="form-label fw-semibold">Ghi chú</label>
                                    <textarea className="form-control" rows="2" placeholder="Mô tả thêm tình trạng xe (nếu có)"
                                        value={form.notes} onChange={(e) => set({ notes: e.target.value })}></textarea>
                                </div>
                                {/* Tóm tắt lịch hẹn trước khi xác nhận */}
                                <div className="col-12">
                                    <div className="bg-light rounded p-3 small">
                                        <div><strong>Xe:</strong> {form.vehicleType} — {form.vehicleInfo}</div>
                                        <div><strong>Dịch vụ:</strong> {form.serviceType}</div>
                                        <div><strong>Thời gian:</strong> {form.appointmentDate
                                            ? `${fmtTime(form.appointmentDate)} ${new Date(form.appointmentDate).toLocaleDateString('vi-VN')}`
                                            : '—'}</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Điều hướng bước */}
                        <div className="d-flex justify-content-between mt-4">
                            <button className="btn btn-outline-secondary" onClick={back} disabled={step === 0}>
                                <i className="fas fa-arrow-left me-1"></i> Quay lại
                            </button>
                            {step < STEPS.length - 1 ? (
                                <button className="btn btn-primary" onClick={next}>
                                    Tiếp tục <i className="fas fa-arrow-right ms-1"></i>
                                </button>
                            ) : (
                                <button className="btn btn-accent" onClick={handleSubmit} disabled={loading}>
                                    {loading ? 'Đang gửi...' : <><i className="fas fa-check me-1"></i> Xác nhận đặt lịch</>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Appointment;
