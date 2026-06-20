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

            <div className="row bg-white rounded shadow-sm p-4">
                <div className="col-md-5">
                    <img src={imageUrl(product.imageUrl)} alt={product.name} onError={onImgError} className="img-fluid rounded" />
                </div>
                <div className="col-md-7">
                    {product.isHot && <span className="badge bg-danger mb-2"><i className="fas fa-fire"></i> Bán chạy</span>}
                    <h3 className="fw-bold">{product.name}</h3>
                    <p className="text-muted">{product.categoryProductName}</p>
                    <h4 className="text-primary fw-bold my-3">{formatPrice(product.price)}</h4>

                    <p>{product.description}</p>

                    <p className="mb-3">
                        Tồn kho:{' '}
                        {outOfStock
                            ? <span className="badge bg-danger">Hết hàng</span>
                            : <span className="badge bg-success">{product.stockQuantity} sản phẩm</span>}
                    </p>

                    {message && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}

                    {!outOfStock && (
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <label className="fw-semibold">Số lượng:</label>
                            <input type="number" min="1" max={product.stockQuantity} value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                className="form-control" style={{ width: 90 }} />
                        </div>
                    )}

                    <div className="d-flex gap-2">
                        <button className="btn btn-primary" disabled={outOfStock} onClick={handleAddToCart}>
                            <i className="fas fa-cart-plus"></i> Thêm vào giỏ
                        </button>
                        <button className="btn btn-success" disabled={outOfStock}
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
