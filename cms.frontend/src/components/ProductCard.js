import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { imageUrl, formatPrice, onImgError } from '../utils/imageUrl';

function ProductCard({ product }) {
    const { addToCart } = useCart();
    const outOfStock = product.stockQuantity <= 0;

    return (
        <article className="product-card">
            {/* Image */}
            <Link to={`/product/${product.id}`} className="product-card__img-wrap" tabIndex="-1" aria-hidden="true">
                <img
                    src={imageUrl(product.imageUrl)}
                    alt={product.name}
                    onError={onImgError}
                    loading="lazy"
                    width="400"
                    height="300"
                />
            </Link>

            {/* Badges */}
            <div className="product-card__badge">
                {product.isHot && (
                    <span className="badge badge-hot">
                        <i className="fas fa-fire me-1" aria-hidden="true"></i>BÁN CHẠY
                    </span>
                )}
                {product.isNew && !product.isHot && (
                    <span className="badge badge-new">MỚI</span>
                )}
                {outOfStock && (
                    <span className="badge badge-out">HẾT HÀNG</span>
                )}
            </div>

            {/* Body */}
            <div className="product-card__body">
                <div className="product-card__cat">{product.categoryProductName}</div>
                <Link to={`/product/${product.id}`} className="product-card__name" style={{ textDecoration: 'none' }}>
                    {product.name}
                </Link>

                <div className="product-card__footer">
                    <span className="product-card__price">{formatPrice(product.price)}</span>
                    <button
                        className="product-card__add"
                        disabled={outOfStock}
                        onClick={() => addToCart(product, 1)}
                        aria-label={outOfStock ? 'Hết hàng' : `Thêm ${product.name} vào giỏ hàng`}
                        title={outOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
                    >
                        <i className={`fas ${outOfStock ? 'fa-ban' : 'fa-cart-plus'}`} aria-hidden="true"></i>
                    </button>
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
