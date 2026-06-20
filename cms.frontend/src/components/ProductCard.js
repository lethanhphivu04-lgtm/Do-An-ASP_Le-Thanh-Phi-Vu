import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { imageUrl, formatPrice, onImgError } from '../utils/imageUrl';

function ProductCard({ product }) {
    const { addToCart } = useCart();
    const outOfStock = product.stockQuantity <= 0;

    return (
        <div className="card h-100 shadow-sm border-0 product-card">
            <Link to={`/product/${product.id}`}>
                <img src={imageUrl(product.imageUrl)} className="card-img-top" alt={product.name}
                    onError={onImgError} style={{ height: 180, objectFit: 'cover' }} />
            </Link>
            <div className="card-body d-flex flex-column">
                {product.isHot && <span className="badge bg-danger mb-1 align-self-start"><i className="fas fa-fire"></i> Bán chạy</span>}
                <Link to={`/product/${product.id}`} className="text-decoration-none text-dark">
                    <h6 className="card-title" style={{ minHeight: 42 }}>{product.name}</h6>
                </Link>
                <div className="text-muted small mb-2">{product.categoryProductName}</div>
                <div className="fw-bold text-primary fs-5 mt-auto">{formatPrice(product.price)}</div>
                <button className="btn btn-sm btn-outline-primary mt-2" disabled={outOfStock}
                    onClick={() => addToCart(product, 1)}>
                    {outOfStock ? 'Hết hàng' : <><i className="fas fa-cart-plus"></i> Thêm vào giỏ</>}
                </button>
            </div>
        </div>
    );
}

export default ProductCard;
