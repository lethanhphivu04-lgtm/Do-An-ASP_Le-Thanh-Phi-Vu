import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import customerService from '../../services/customerService';
import customerVehicleService from '../../services/customerVehicleService';

const VEHICLE_TYPES = ['Xe máy', 'Ô tô', 'Xe tải'];
const TYPE_ICON = { 'Xe máy': 'fa-motorcycle', 'Ô tô': 'fa-car-side', 'Xe tải': 'fa-truck' };
const EMPTY_VEHICLE = { vehicleType: 'Xe máy', name: '', licensePlate: '' };

// ===== "Xe của tôi": lưu xe để đặt lịch / tra cứu không phải nhập lại =====
function MyVehicles({ customerId }) {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null); // id đang sửa, hoặc 'new'
    const [draft, setDraft] = useState(EMPTY_VEHICLE);
    const [msg, setMsg] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(() => {
        setLoading(true);
        customerVehicleService.getByCustomer(customerId)
            .then((list) => setVehicles(list || []))
            .catch(() => setVehicles([]))
            .finally(() => setLoading(false));
    }, [customerId]);

    useEffect(() => { load(); }, [load]);

    const startAdd = () => { setEditing('new'); setDraft(EMPTY_VEHICLE); setMsg(null); };
    const startEdit = (v) => { setEditing(v.id); setDraft({ vehicleType: v.vehicleType, name: v.name, licensePlate: v.licensePlate || '' }); setMsg(null); };
    const cancel = () => { setEditing(null); setDraft(EMPTY_VEHICLE); };

    const save = async () => {
        if (!draft.name.trim()) { setMsg({ type: 'danger', text: 'Vui lòng nhập tên xe.' }); return; }
        setSaving(true);
        try {
            const payload = { customerId, vehicleType: draft.vehicleType, name: draft.name.trim(), licensePlate: draft.licensePlate.trim() || null };
            if (editing === 'new') await customerVehicleService.create(payload);
            else await customerVehicleService.update(editing, payload);
            cancel();
            load();
        } catch (err) {
            setMsg({ type: 'danger', text: err.response?.data?.message || 'Lưu xe thất bại.' });
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id) => {
        if (!window.confirm('Xóa xe này khỏi tài khoản?')) return;
        try { await customerVehicleService.remove(id, customerId); load(); }
        catch { setMsg({ type: 'danger', text: 'Xóa xe thất bại.' }); }
    };

    return (
        <div className="card border-0 shadow-sm rounded-3 mt-4">
            <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold mb-0"><i className="fas fa-car-side me-2" style={{ color: 'var(--ac-accent)' }}></i>Xe của tôi</h5>
                    {editing === null && (
                        <button className="btn btn-sm btn-outline-primary" onClick={startAdd}><i className="fas fa-plus me-1"></i>Thêm xe</button>
                    )}
                </div>
                <p className="text-muted small">Lưu sẵn thông tin xe để khi đặt lịch / kiểm tra tương thích chỉ cần chọn, không phải gõ lại.</p>

                {msg && <div className={`alert alert-${msg.type} py-2`}>{msg.text}</div>}

                {/* Form thêm/sửa */}
                {editing !== null && (
                    <div className="border rounded p-3 mb-3 bg-light">
                        <div className="row g-2">
                            <div className="col-md-4">
                                <label className="form-label small mb-1">Loại xe</label>
                                <select className="form-select" value={draft.vehicleType}
                                    onChange={(e) => setDraft({ ...draft, vehicleType: e.target.value })}>
                                    {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div className="col-md-5">
                                <label className="form-label small mb-1">Tên / đời xe *</label>
                                <input className="form-control" placeholder="Honda Wave Alpha 2019"
                                    value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label small mb-1">Biển số</label>
                                <input className="form-control" placeholder="59X1-123.45"
                                    value={draft.licensePlate} onChange={(e) => setDraft({ ...draft, licensePlate: e.target.value })} />
                            </div>
                        </div>
                        <div className="d-flex gap-2 mt-3">
                            <button className="btn btn-sm btn-primary" onClick={save} disabled={saving}>
                                {saving ? 'Đang lưu...' : <><i className="fas fa-check me-1"></i>Lưu</>}
                            </button>
                            <button className="btn btn-sm btn-outline-secondary" onClick={cancel}>Hủy</button>
                        </div>
                    </div>
                )}

                {/* Danh sách xe */}
                {loading ? (
                    <p className="text-muted small mb-0">Đang tải...</p>
                ) : vehicles.length === 0 ? (
                    editing === null && <p className="text-muted small mb-0">Chưa có xe nào được lưu.</p>
                ) : (
                    <ul className="list-group">
                        {vehicles.map((v) => (
                            <li key={v.id} className="list-group-item d-flex align-items-center justify-content-between">
                                <span>
                                    <i className={`fas ${TYPE_ICON[v.vehicleType] || 'fa-car-side'} me-2 text-muted`}></i>
                                    <strong>{v.name}</strong>
                                    {v.licensePlate && <span className="text-muted small ms-2">{v.licensePlate}</span>}
                                    <span className="badge bg-light text-muted ms-2">{v.vehicleType}</span>
                                </span>
                                <span className="d-flex gap-1">
                                    <button className="btn btn-sm btn-outline-warning" onClick={() => startEdit(v)}><i className="fas fa-edit"></i></button>
                                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(v.id)}><i className="fas fa-trash"></i></button>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

function Profile() {
    const { customer, isLoggedIn, updateCustomer } = useAuth();
    const [form, setForm] = useState({
        fullName: customer?.fullName || '',
        phone: customer?.phone || '',
        address: customer?.address || '',
    });
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    if (!isLoggedIn) return (
        <div className="container py-5 text-center">
            <i className="fas fa-user-lock fa-2x text-muted mb-3"></i>
            <h5>Vui lòng đăng nhập để xem thông tin tài khoản</h5>
            <Link to="/login" className="btn btn-primary mt-3">Đăng nhập</Link>
        </div>
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        if (!form.fullName.trim()) { setMessage({ type: 'danger', text: 'Vui lòng nhập họ tên.' }); return; }
        setLoading(true);
        try {
            const updated = await customerService.updateProfile(customer.id, form);
            updateCustomer(updated); // đồng bộ lại phiên đăng nhập + localStorage
            setMessage({ type: 'success', text: 'Đã cập nhật thông tin tài khoản.' });
        } catch (err) {
            setMessage({ type: 'danger', text: err.response?.data?.message || 'Cập nhật thất bại, vui lòng thử lại.' });
        } finally {
            setLoading(false);
        }
    };

    const missingInfo = !customer.phone || !customer.address;

    return (
        <div className="container py-4" style={{ maxWidth: 640 }}>
            <h3 className="fw-bold mb-4" style={{ color: 'var(--ac-ink)' }}>
                <i className="fas fa-user-gear me-2" style={{ color: 'var(--ac-accent)' }} aria-hidden="true"></i>
                Thông tin tài khoản
            </h3>

            {missingInfo && (
                <div className="alert alert-warning d-flex align-items-center gap-2 py-2" role="alert">
                    <i className="fas fa-circle-info" aria-hidden="true"></i>
                    <span>Thêm số điện thoại và địa chỉ để lần sau đặt hàng nhanh hơn (tự điền sẵn khi thanh toán).</span>
                </div>
            )}

            <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body p-4">
                    {message && (
                        <div className={`alert alert-${message.type} d-flex align-items-center gap-2 py-2`} role="alert">
                            <i className={`fas ${message.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} aria-hidden="true"></i>
                            <span>{message.text}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-3">
                            <label htmlFor="pf-name" className="form-label">Họ tên *</label>
                            <input id="pf-name" className="form-control" required
                                value={form.fullName} onChange={set('fullName')} autoComplete="name" />
                        </div>

                        <div className="mb-3">
                            <label htmlFor="pf-email" className="form-label">Email</label>
                            <input id="pf-email" type="email" className="form-control" value={customer.email || ''}
                                disabled readOnly autoComplete="email" />
                            <small className="text-muted">Email đăng nhập không thể thay đổi.</small>
                        </div>

                        <div className="row g-3 mb-4">
                            <div className="col-md-6">
                                <label htmlFor="pf-phone" className="form-label">Số điện thoại</label>
                                <input id="pf-phone" type="tel" className="form-control"
                                    value={form.phone} onChange={set('phone')} autoComplete="tel"
                                    placeholder="VD: 0901 234 567" />
                            </div>
                            <div className="col-md-6">
                                <label htmlFor="pf-addr" className="form-label">Địa chỉ giao hàng</label>
                                <input id="pf-addr" className="form-control"
                                    value={form.address} onChange={set('address')} autoComplete="street-address"
                                    placeholder="Số nhà, đường, phường/xã, quận/huyện" />
                            </div>
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading
                                    ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Đang lưu...</>
                                    : <><i className="fas fa-floppy-disk me-2" aria-hidden="true"></i>Lưu thay đổi</>}
                            </button>
                            <Link to="/orders" className="btn btn-outline-primary">
                                <i className="fas fa-box-open me-2" aria-hidden="true"></i>Đơn hàng của tôi
                            </Link>
                        </div>
                    </form>
                </div>
            </div>

            {/* Quản lý "Xe của tôi" */}
            <MyVehicles customerId={customer.id} />
        </div>
    );
}

export default Profile;
