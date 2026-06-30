import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import productService from '../../services/productService';
import { useCart } from '../../context/CartContext';
import { imageUrl, formatPrice, onImgError } from '../../utils/imageUrl';

function ProductDetail() {
    const { id } = useParams();
    const { addToCart } = useCart();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        setLoading(true);
        productService.getById(id)
            .then(setProduct)
            .catch((e) => { console.error(e); setProduct(null); })
            .finally(() => setLoading(false));
    }, [id]);

    const handleAddToCart = () => {
        // Chặn vượt tồn kho ngay phía giao diện
        if (quantity > product.stockQuantity) {
            setMessage({ type: 'danger', text: 'Số lượng sản phẩm trong kho không đủ!' });
            return;
        }
        addToCart(product, quantity);
        setMessage({ type: 'success', text: 'Đã thêm vào giỏ hàng!' });
    };

    if (loading) return <div className="container py-5 text-center"><div className="spinner-border text-primary"></div></div>;

    if (!product) return (
        <div className="container py-5 text-center">
            <h5 className="text-danger">Sản phẩm không tồn tại</h5>
            <Link to="/shop" className="btn btn-primary mt-3">Về cửa hàng</Link>
        </div>
    );

    const outOfStock = product.stockQuantity <= 0;

    return (
        <div className="container py-4">
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb small">
                    <li className="breadcrumb-item"><Link to="/">Trang chủ</Link></li>
                    <li className="breadcrumb-item"><Link to="/shop">Cửa hàng</Link></li>
                    <li className="breadcrumb-item active">{product.name}</li>
                </ol>
            </nav>

            <div className="row ac-panel p-4 g-4">
                <div className="col-md-5">
                    <img src={imageUrl(product.imageUrl)} alt={product.name} onError={onImgError} className="img-fluid rounded" />
                </div>
                <div className="col-md-7">
                    {product.isHot && <span className="badge bg-danger mb-2"><i className="fas fa-fire me-1"></i>Bán chạy</span>}
                    <h3 className="fw-bold" style={{ color: 'var(--ac-ink)' }}>{product.name}</h3>
                    <p className="text-muted mb-2">{product.categoryProductName}</p>

                    <div className="d-flex align-items-baseline gap-2 my-3">
                        <h3 className="fw-bold mb-0 text-accent">{formatPrice(product.price)}</h3>
                        {outOfStock
                            ? <span className="badge rounded-pill text-bg-danger">Hết hàng</span>
                            : <span className="badge rounded-pill text-bg-success">Còn {product.stockQuantity} sản phẩm</span>}
                    </div>

                    {product.description && <p>{product.description}</p>}

                    {/* Bảng thông số kỹ thuật */}
                    <table className="table spec-table mb-4">
                        <tbody>
                            <tr><th><i className="fas fa-tag me-2 text-muted"></i>Danh mục</th><td>{product.categoryProductName}</td></tr>
                            <tr><th><i className="fas fa-boxes-stacked me-2 text-muted"></i>Tồn kho</th><td>{product.stockQuantity} sản phẩm</td></tr>
                            <tr><th><i className="fas fa-shield-halved me-2 text-muted"></i>Bảo hành</th><td>Chính hãng</td></tr>
                        </tbody>
                    </table>

                    {/* Widget tương thích xe — điểm nhấn của AutoCare */}
                    <div className="compat-widget mb-4">
                        <div className="d-flex align-items-center gap-3">
                            <div className="compat-ico"><i className="fas fa-car-side"></i></div>
                            <div className="flex-grow-1">
                                <div className="fw-bold">Sản phẩm này có lắp vừa xe của bạn?</div>
                                <small className="text-muted">Kiểm tra tương thích theo hãng / dòng xe trước khi mua.</small>
                            </div>
                            <Link to={`/lookup?productId=${product.id}`} className="btn btn-accent flex-shrink-0">
                                <i className="fas fa-magnifying-glass me-1"></i> Kiểm tra
                            </Link>
                        </div>
                    </div>

                    {message && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}

                    {!outOfStock && (
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <span className="fw-semibold">Số lượng</span>
                            <div className="qty-stepper">
                                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
                                <input value={quantity} readOnly aria-label="Số lượng" />
                                <button type="button" onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}>+</button>
                            </div>
                        </div>
                    )}

                    <div className="d-flex gap-2">
                        <button className="btn btn-accent btn-lg" disabled={outOfStock} onClick={handleAddToCart}>
                            <i className="fas fa-cart-plus me-1"></i> Thêm vào giỏ
                        </button>
                        <button className="btn btn-primary btn-lg" disabled={outOfStock}
                            onClick={() => { handleAddToCart(); if (quantity <= product.stockQuantity) navigate('/cart'); }}>
                            Mua ngay
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
