import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import vehicleService from '../../services/vehicleService';
import { imageUrl, formatPrice, onImgError } from '../../utils/imageUrl';

function VehicleLookup() {
    const { addToCart } = useCart();
    const [searchParams] = useSearchParams();
    const productId = searchParams.get('productId'); // tới từ widget trang chi tiết sản phẩm

    const [brands, setBrands] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [brand, setBrand] = useState('');
    const [keyword, setKeyword] = useState('');
    const [productFilter, setProductFilter] = useState(null); // phụ tùng đang lọc theo (chế độ tra ngược)
    const [selected, setSelected] = useState(null); // chi tiết dòng xe + phụ tùng
    const [loading, setLoading] = useState(false);
    const [loadingDetail, setLoadingDetail] = useState(false);

    // Nạp danh sách hãng xe cho dropdown lọc
    useEffect(() => {
        vehicleService.getBrands().then((d) => setBrands(d || [])).catch(() => setBrands([]));
    }, []);

    // Nạp danh sách dòng xe theo bộ lọc
    const loadVehicles = useCallback(() => {
        setLoading(true);
        vehicleService.getAll({ brand: brand || undefined, keyword: keyword || undefined })
            .then((d) => setVehicles(d || []))
            .catch(() => setVehicles([]))
            .finally(() => setLoading(false));
    }, [brand, keyword]);

    // Chế độ TRA NGƯỢC: khi có productId -> chỉ hiện các dòng xe lắp vừa phụ tùng đó
    useEffect(() => {
        if (!productId) { setProductFilter(null); return; }
        setLoading(true);
        setSelected(null);
        vehicleService.getByProduct(productId)
            .then((d) => { setProductFilter(d.product); setVehicles(d.vehicles || []); })
            .catch(() => { setProductFilter(null); setVehicles([]); })
            .finally(() => setLoading(false));
    }, [productId]);

    // Tự nạp lại khi đổi hãng xe (bỏ qua khi đang ở chế độ tra ngược theo phụ tùng)
    useEffect(() => { if (!productId) loadVehicles(); }, [brand, productId]); // eslint-disable-line react-hooks/exhaustive-deps

    const selectVehicle = (id) => {
        setLoadingDetail(true);
        vehicleService.getById(id)
            .then((d) => setSelected(d))
            .catch(() => setSelected(null))
            .finally(() => setLoadingDetail(false));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="container py-4">
            <h3 className="section-title mb-1">Tra cứu phụ tùng theo dòng xe</h3>
            <p className="text-muted">Chọn dòng xe của bạn để xem các phụ tùng tương thích (dầu nhớt, lốp, bugi...).</p>

            {/* Banner chế độ tra ngược: lọc theo 1 phụ tùng cụ thể */}
            {productFilter && (
                <div className="compat-widget mb-4 d-flex align-items-center gap-3">
                    <img src={imageUrl(productFilter.imageUrl)} alt={productFilter.name} onError={onImgError}
                        style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 10 }} />
                    <div className="flex-grow-1">
                        <div className="small text-muted">Các dòng xe lắp vừa phụ tùng</div>
                        <div className="fw-bold">{productFilter.name}</div>
                    </div>
                    <Link to="/lookup" className="btn btn-outline-secondary btn-sm flex-shrink-0">
                        <i className="fas fa-list me-1"></i> Xem tất cả dòng xe
                    </Link>
                </div>
            )}

            {/* Chi tiết phụ tùng tương thích của dòng xe đã chọn */}
            {selected && (
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <div>
                                <h5 className="fw-bold mb-0">{selected.brand} {selected.model}</h5>
                                {selected.year && <span className="text-muted small">Đời {selected.year}</span>}
                                {selected.description && <p className="text-muted small mb-0">{selected.description}</p>}
                            </div>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setSelected(null)}>
                                <i className="fas fa-times"></i> Đóng
                            </button>
                        </div>

                        <h6 className="fw-bold mb-3">Phụ tùng tương thích ({selected.parts?.length || 0})</h6>
                        {(!selected.parts || selected.parts.length === 0) ? (
                            <p className="text-muted">Chưa có dữ liệu phụ tùng cho dòng xe này.</p>
                        ) : (
                            <div className="row g-3">
                                {selected.parts.map((item) => {
                                    const p = item.product;
                                    const outOfStock = p.stockQuantity <= 0;
                                    return (
                                        <div className="col-md-6 col-lg-4" key={p.id}>
                                            <div className="card h-100 border">
                                                <Link to={`/product/${p.id}`}>
                                                    <img src={imageUrl(p.imageUrl)} className="card-img-top" alt={p.name}
                                                        onError={onImgError} style={{ height: 150, objectFit: 'cover' }} />
                                                </Link>
                                                <div className="card-body d-flex flex-column">
                                                    <Link to={`/product/${p.id}`} className="text-decoration-none text-dark">
                                                        <h6 className="card-title small fw-bold" style={{ minHeight: 38 }}>{p.name}</h6>
                                                    </Link>
                                                    <div className="text-muted small">{p.categoryProductName}</div>
                                                    {item.note && <div className="small text-info"><i className="fas fa-circle-info"></i> {item.note}</div>}
                                                    <div className="fw-bold text-primary mt-auto">{formatPrice(p.price)}</div>
                                                    <button className="btn btn-sm btn-outline-primary mt-2" disabled={outOfStock}
                                                        onClick={() => addToCart(p, 1)}>
                                                        {outOfStock ? 'Hết hàng' : <><i className="fas fa-cart-plus"></i> Thêm vào giỏ</>}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Bộ lọc (ẩn khi đang lọc theo phụ tùng cụ thể) */}
            {!productFilter && (
                <div className="row g-2 mb-4">
                    <div className="col-md-4">
                        <select className="form-select" value={brand} onChange={(e) => setBrand(e.target.value)}>
                            <option value="">Tất cả hãng xe</option>
                            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
                        </select>
                    </div>
                    <div className="col-md-6">
                        <input className="form-control" placeholder="Tìm theo hãng / dòng xe..."
                            value={keyword} onChange={(e) => setKeyword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && loadVehicles()} />
                    </div>
                    <div className="col-md-2 d-grid">
                        <button className="btn btn-primary" onClick={loadVehicles}><i className="fas fa-search"></i> Tìm</button>
                    </div>
                </div>
            )}

            {/* Danh sách dòng xe */}
            {loading ? (
                <p className="text-center text-muted py-4">Đang tải...</p>
            ) : vehicles.length === 0 ? (
                <div className="text-center text-muted py-5">
                    <i className="fas fa-car-on fa-2x mb-2"></i>
                    <p>{productFilter ? 'Chưa có dòng xe nào được ghi nhận lắp vừa phụ tùng này.' : 'Không tìm thấy dòng xe phù hợp.'}</p>
                </div>
            ) : (
                <div className="row g-3">
                    {vehicles.map((v) => (
                        <div className="col-md-6 col-lg-4" key={v.id}>
                            <div className="card h-100 shadow-sm border-0">
                                <img src={imageUrl(v.imageUrl)} className="card-img-top" alt={`${v.brand} ${v.model}`}
                                    onError={onImgError} style={{ height: 170, objectFit: 'cover' }} />
                                <div className="card-body d-flex flex-column">
                                    <h6 className="fw-bold mb-0">{v.brand} {v.model}</h6>
                                    {v.year && <span className="text-muted small">Đời {v.year}</span>}
                                    <span className="badge bg-info align-self-start my-2">{v.partCount} phụ tùng tương thích</span>
                                    {productFilter && v.note && (
                                        <div className="small text-success mb-1"><i className="fas fa-circle-check me-1"></i>{v.note}</div>
                                    )}
                                    {v.description && <p className="text-muted small">{v.description}</p>}
                                    <button className="btn btn-sm btn-primary mt-auto" onClick={() => selectVehicle(v.id)}
                                        disabled={loadingDetail}>
                                        <i className="fas fa-screwdriver-wrench"></i> Xem phụ tùng phù hợp
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default VehicleLookup;
